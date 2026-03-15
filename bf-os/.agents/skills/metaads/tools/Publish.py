# /// script
# requires-python = ">=3.11"
# dependencies = [
#     "requests",
#     "python-dotenv",
# ]
# ///
"""
Meta Ads Campaign Publisher (Marketing API)

Publishes ad campaigns to Meta Ads Manager. Creates campaigns, ad sets,
creatives, and ads — all in PAUSED state for manual review before activation.

Usage:
    uv run scripts/meta-ads-publish.py --setup                  # Credential setup guide
    uv run scripts/meta-ads-publish.py --check                  # Verify API access
    uv run scripts/meta-ads-publish.py --list-accounts          # List accessible ad accounts
    uv run scripts/meta-ads-publish.py --list-pages             # List accessible Facebook pages
    uv run scripts/meta-ads-publish.py --list-pixels            # List pixels for active ad account
    uv run scripts/meta-ads-publish.py --upload-images DIR      # Upload images, get hashes
    uv run scripts/meta-ads-publish.py --publish CONFIG.json    # Publish full campaign (PAUSED)
    uv run scripts/meta-ads-publish.py --list                   # List campaigns
    uv run scripts/meta-ads-publish.py --status CAMPAIGN_ID     # Campaign hierarchy status
    uv run scripts/meta-ads-publish.py --pause CAMPAIGN_ID      # Pause campaign
    uv run scripts/meta-ads-publish.py --resume CAMPAIGN_ID     # Resume (activate) campaign

Environment variables (or .env file):
    META_ADS_ACCESS_TOKEN - System User token with ads_management permission
    META_ADS_ACCOUNT_ID   - Optional default ad account ID (format: act_XXXXXXXXX)
"""

import argparse
import json
import os
import sqlite3
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import requests
from dotenv import load_dotenv

# Load environment variables from current working directory
PROJECT_ROOT = Path.cwd()
load_dotenv(PROJECT_ROOT / ".env")

ACCESS_TOKEN = os.getenv("META_ADS_ACCESS_TOKEN", "")
ACCOUNT_ID = os.getenv("META_ADS_ACCOUNT_ID", "")
DEFAULT_PAGE_ID = os.getenv("META_DEFAULT_PAGE_ID", "")
DEFAULT_PIXEL_ID = os.getenv("META_DEFAULT_PIXEL_ID", "")

API_BASE = "https://graph.facebook.com/v21.0"
DB_PATH = PROJECT_ROOT / "Analytics" / "meta-ads" / "metaads_entities.db"


# ---------------------------------------------------------------------------
# API helpers
# ---------------------------------------------------------------------------

def normalize_account_id(account_id: str) -> str:
    """Normalize account IDs to act_ format."""
    account_id = account_id.strip()
    if not account_id:
        return account_id
    return account_id if account_id.startswith("act_") else f"act_{account_id}"


def set_active_account(account_id: str) -> None:
    """Set global account context for this run."""
    global ACCOUNT_ID
    ACCOUNT_ID = normalize_account_id(account_id)


def list_accessible_accounts() -> list[dict]:
    """List ad accounts accessible by the current token."""
    result = api_request(
        "GET",
        "me/adaccounts",
        params={
            "fields": "id,account_id,name,account_status,currency,timezone_name,business_name",
            "limit": 500,
        },
    )
    return result.get("data", []) if result else []


def list_accessible_pages() -> list[dict]:
    """List Facebook pages accessible by the current token."""
    return api_get_all(
        "me/accounts",
        params={"fields": "id,name,category", "limit": 25},
        max_pages=100,
    )


def list_pixels_for_account() -> list[dict]:
    """List pixels for the current ad account."""
    result = api_request(
        "GET",
        f"{ACCOUNT_ID}/adspixels",
        params={"fields": "id,name,code,owner_ad_account,business", "limit": 500},
    )
    return result.get("data", []) if result else []

def api_request(
    method: str,
    endpoint: str,
    params: dict | None = None,
    data: dict | None = None,
    files: dict | None = None,
    max_retries: int = 5,
) -> dict | None:
    """Unified API handler with rate limiting, Meta error parsing, exponential backoff."""
    params = params or {}
    params["access_token"] = ACCESS_TOKEN

    url = f"{API_BASE}/{endpoint}"

    for attempt in range(max_retries):
        try:
            response = requests.request(
                method, url, params=params, data=data, files=files, timeout=60
            )

            if response.status_code == 429:
                retry_after = int(response.headers.get("Retry-After", 2 ** attempt))
                print(f"  Rate limited. Waiting {retry_after}s...")
                time.sleep(retry_after)
                continue

            if response.status_code not in (200, 201):
                error = response.json().get("error", {})
                error_msg = error.get("message", response.text[:300])
                error_code = error.get("code", "")
                error_subcode = error.get("error_subcode", "")

                # Transient errors — retry
                if error_code in (1, 2, 4, 17):
                    wait = 2 ** attempt
                    print(f"  Transient API error (code {error_code}). Retrying in {wait}s...")
                    time.sleep(wait)
                    continue

                print(f"  API Error [{error_code}]: {error_msg}")
                if error_subcode:
                    print(f"  Subcode: {error_subcode}")
                return None

            return response.json()

        except requests.RequestException as e:
            if attempt < max_retries - 1:
                wait = 2 ** attempt
                print(f"  Request error: {e}. Retrying in {wait}s...")
                time.sleep(wait)
            else:
                print(f"  Request failed after {max_retries} attempts: {e}")
                return None

    return None


def api_get_all(
    endpoint: str,
    params: dict | None = None,
    max_pages: int = 100,
) -> list[dict]:
    """Fetch paginated Graph API collections."""
    rows: list[dict] = []
    first = api_request("GET", endpoint, params=params)
    if not first:
        return rows

    rows.extend(first.get("data", []))
    next_url = (first.get("paging") or {}).get("next")
    page_count = 1

    while next_url and page_count < max_pages:
        try:
            response = requests.get(next_url, timeout=60)
            if response.status_code != 200:
                break
            payload = response.json()
            rows.extend(payload.get("data", []))
            next_url = (payload.get("paging") or {}).get("next")
            page_count += 1
        except requests.RequestException:
            break

    return rows


# ---------------------------------------------------------------------------
# Local entity store (SQLite)
# ---------------------------------------------------------------------------

def db_connect() -> sqlite3.Connection:
    """Open SQLite connection for the local entity catalog."""
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def db_ensure_column(conn: sqlite3.Connection, table: str, column: str, ddl: str) -> None:
    existing = {row["name"] for row in conn.execute(f"PRAGMA table_info({table})").fetchall()}
    if column not in existing:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {ddl}")


def db_init(conn: sqlite3.Connection) -> None:
    """Create catalog schema if missing."""
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS businesses (
            id TEXT PRIMARY KEY,
            name TEXT,
            verification_status TEXT,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS ad_accounts (
            id TEXT PRIMARY KEY,
            account_id TEXT,
            name TEXT,
            account_status INTEGER,
            currency TEXT,
            timezone_name TEXT,
            business_id TEXT,
            business_name TEXT,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (business_id) REFERENCES businesses(id)
        );

        CREATE TABLE IF NOT EXISTS pages (
            id TEXT PRIMARY KEY,
            name TEXT,
            category TEXT,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS pixels (
            id TEXT PRIMARY KEY,
            name TEXT,
            code TEXT,
            owner_ad_account_id TEXT,
            business_id TEXT,
            business_name TEXT,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (owner_ad_account_id) REFERENCES ad_accounts(id),
            FOREIGN KEY (business_id) REFERENCES businesses(id)
        );

        CREATE TABLE IF NOT EXISTS campaigns (
            id TEXT PRIMARY KEY,
            ad_account_id TEXT,
            name TEXT,
            objective TEXT,
            status TEXT,
            effective_status TEXT,
            created_time TEXT,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (ad_account_id) REFERENCES ad_accounts(id)
        );

        CREATE TABLE IF NOT EXISTS creatives (
            id TEXT PRIMARY KEY,
            ad_account_id TEXT,
            name TEXT,
            page_id TEXT,
            link_url TEXT,
            status TEXT DEFAULT 'draft',
            version INTEGER DEFAULT 1,
            metadata_json TEXT DEFAULT '{}',
            updated_at TEXT NOT NULL,
            FOREIGN KEY (ad_account_id) REFERENCES ad_accounts(id)
        );

        CREATE TABLE IF NOT EXISTS creative_campaign_links (
            creative_id TEXT NOT NULL,
            campaign_id TEXT NOT NULL,
            ad_account_id TEXT,
            relation_type TEXT NOT NULL DEFAULT 'attached',
            created_by TEXT NOT NULL DEFAULT 'system',
            created_at TEXT NOT NULL,
            PRIMARY KEY (creative_id, campaign_id),
            FOREIGN KEY (creative_id) REFERENCES creatives(id),
            FOREIGN KEY (campaign_id) REFERENCES campaigns(id),
            FOREIGN KEY (ad_account_id) REFERENCES ad_accounts(id)
        );

        CREATE TABLE IF NOT EXISTS action_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            action TEXT NOT NULL,
            entity_type TEXT NOT NULL,
            entity_id TEXT,
            ad_account_id TEXT,
            actor TEXT NOT NULL DEFAULT 'system',
            status TEXT NOT NULL,
            detail TEXT,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS api_keys (
            key_id TEXT PRIMARY KEY,
            key_hash TEXT NOT NULL UNIQUE,
            role TEXT NOT NULL,
            label TEXT,
            status TEXT NOT NULL DEFAULT 'active',
            created_by TEXT NOT NULL DEFAULT 'system',
            revoked_by TEXT,
            metadata_json TEXT DEFAULT '{}',
            created_at TEXT NOT NULL,
            revoked_at TEXT,
            last_used_at TEXT
        );

        CREATE TABLE IF NOT EXISTS auth_sessions (
            session_id TEXT PRIMARY KEY,
            source TEXT NOT NULL,
            key_id TEXT,
            role TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'active',
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            revoked_at TEXT,
            last_used_at TEXT,
            metadata_json TEXT DEFAULT '{}'
        );

        CREATE TABLE IF NOT EXISTS sync_state (
            key TEXT PRIMARY KEY,
            value TEXT,
            updated_at TEXT NOT NULL
        );
        """
    )
    # Backward-compatible migrations for existing databases.
    db_ensure_column(conn, "creatives", "status", "TEXT DEFAULT 'draft'")
    db_ensure_column(conn, "creatives", "version", "INTEGER DEFAULT 1")
    db_ensure_column(conn, "creatives", "metadata_json", "TEXT DEFAULT '{}'")
    db_ensure_column(conn, "api_keys", "created_by", "TEXT DEFAULT 'system'")
    db_ensure_column(conn, "api_keys", "revoked_by", "TEXT")
    db_ensure_column(conn, "api_keys", "metadata_json", "TEXT DEFAULT '{}'")
    db_ensure_column(conn, "api_keys", "revoked_at", "TEXT")
    db_ensure_column(conn, "api_keys", "last_used_at", "TEXT")
    db_ensure_column(conn, "auth_sessions", "metadata_json", "TEXT DEFAULT '{}'")
    db_ensure_column(conn, "auth_sessions", "last_used_at", "TEXT")
    conn.commit()


def db_set_state(conn: sqlite3.Connection, key: str, value: str) -> None:
    now = datetime.now(timezone.utc).isoformat()
    conn.execute(
        """
        INSERT INTO sync_state (key, value, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET
            value = excluded.value,
            updated_at = excluded.updated_at
        """,
        (key, value, now),
    )


def db_log_action(
    conn: sqlite3.Connection,
    action: str,
    entity_type: str,
    entity_id: str | None,
    ad_account_id: str | None,
    status: str,
    detail: str = "",
    actor: str = "system",
) -> None:
    """Append immutable action log entry."""
    conn.execute(
        """
        INSERT INTO action_logs (action, entity_type, entity_id, ad_account_id, actor, status, detail, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            action,
            entity_type,
            entity_id,
            normalize_account_id(ad_account_id or "") if ad_account_id else None,
            actor,
            status,
            detail,
            datetime.now(timezone.utc).isoformat(),
        ),
    )

def db_create_api_key(
    key_id: str,
    key_hash: str,
    role: str,
    label: str = "",
    created_by: str = "system",
    metadata_json: str = "{}",
) -> bool:
    if role not in {"operator", "admin"}:
        return False
    now = datetime.now(timezone.utc).isoformat()
    conn = db_connect()
    db_init(conn)
    try:
        conn.execute(
            """
            INSERT INTO api_keys (
                key_id, key_hash, role, label, status, created_by, metadata_json, created_at
            ) VALUES (?, ?, ?, ?, 'active', ?, ?, ?)
            """,
            (key_id, key_hash, role, label, created_by, metadata_json, now),
        )
        db_log_action(
            conn=conn,
            action="api_key_create",
            entity_type="api_key",
            entity_id=key_id,
            ad_account_id=None,
            status="success",
            detail=json.dumps({"role": role, "label": label}),
            actor=created_by,
        )
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        conn.rollback()
        return False
    finally:
        conn.close()


def db_list_api_keys(include_revoked: bool = False, limit: int = 500) -> list[sqlite3.Row]:
    conn = db_connect()
    db_init(conn)
    if include_revoked:
        rows = conn.execute(
            """
            SELECT key_id, role, label, status, created_by, revoked_by, metadata_json, created_at, revoked_at, last_used_at
            FROM api_keys
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    else:
        rows = conn.execute(
            """
            SELECT key_id, role, label, status, created_by, revoked_by, metadata_json, created_at, revoked_at, last_used_at
            FROM api_keys
            WHERE status = 'active'
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    conn.close()
    return rows


def db_get_api_key_by_hash(key_hash: str) -> sqlite3.Row | None:
    conn = db_connect()
    db_init(conn)
    row = conn.execute(
        """
        SELECT key_id, role, status, label
        FROM api_keys
        WHERE key_hash = ?
        LIMIT 1
        """,
        (key_hash,),
    ).fetchone()
    conn.close()
    return row


def db_get_api_key(key_id: str) -> sqlite3.Row | None:
    conn = db_connect()
    db_init(conn)
    row = conn.execute(
        """
        SELECT key_id, role, status, label, metadata_json, created_by, revoked_by, created_at, revoked_at, last_used_at
        FROM api_keys
        WHERE key_id = ?
        LIMIT 1
        """,
        (key_id,),
    ).fetchone()
    conn.close()
    return row


def db_touch_api_key(key_id: str) -> None:
    conn = db_connect()
    db_init(conn)
    conn.execute(
        "UPDATE api_keys SET last_used_at = ? WHERE key_id = ?",
        (datetime.now(timezone.utc).isoformat(), key_id),
    )
    conn.commit()
    conn.close()


def db_revoke_api_key(key_id: str, revoked_by: str = "system") -> bool:
    conn = db_connect()
    db_init(conn)
    now = datetime.now(timezone.utc).isoformat()
    cur = conn.execute(
        """
        UPDATE api_keys
        SET status = 'revoked', revoked_at = ?, revoked_by = ?
        WHERE key_id = ? AND status != 'revoked'
        """,
        (now, revoked_by, key_id),
    )
    changed = cur.rowcount > 0
    db_log_action(
        conn=conn,
        action="api_key_revoke",
        entity_type="api_key",
        entity_id=key_id,
        ad_account_id=None,
        status="success" if changed else "failure",
        detail=json.dumps({}),
        actor=revoked_by,
    )
    conn.commit()
    conn.close()
    return changed


def db_create_session(
    session_id: str,
    source: str,
    role: str,
    key_id: str | None,
    expires_at: str,
    metadata_json: str = "{}",
) -> bool:
    conn = db_connect()
    db_init(conn)
    try:
        conn.execute(
            """
            INSERT INTO auth_sessions (
                session_id, source, key_id, role, status, created_at, expires_at, metadata_json
            ) VALUES (?, ?, ?, ?, 'active', ?, ?, ?)
            """,
            (
                session_id,
                source,
                key_id,
                role,
                datetime.now(timezone.utc).isoformat(),
                expires_at,
                metadata_json,
            ),
        )
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        conn.rollback()
        return False
    finally:
        conn.close()


def db_get_session(session_id: str) -> sqlite3.Row | None:
    conn = db_connect()
    db_init(conn)
    row = conn.execute(
        """
        SELECT session_id, source, key_id, role, status, created_at, expires_at, revoked_at, last_used_at, metadata_json
        FROM auth_sessions
        WHERE session_id = ?
        LIMIT 1
        """,
        (session_id,),
    ).fetchone()
    conn.close()
    return row


def db_touch_session(session_id: str) -> None:
    conn = db_connect()
    db_init(conn)
    conn.execute(
        "UPDATE auth_sessions SET last_used_at = ? WHERE session_id = ?",
        (datetime.now(timezone.utc).isoformat(), session_id),
    )
    conn.commit()
    conn.close()


def db_revoke_session(session_id: str) -> bool:
    conn = db_connect()
    db_init(conn)
    now = datetime.now(timezone.utc).isoformat()
    cur = conn.execute(
        """
        UPDATE auth_sessions
        SET status = 'revoked', revoked_at = ?
        WHERE session_id = ? AND status != 'revoked'
        """,
        (now, session_id),
    )
    changed = cur.rowcount > 0
    conn.commit()
    conn.close()
    return changed


def db_link_creative_campaign(
    creative_id: str,
    campaign_id: str,
    account_id: str | None = None,
    relation_type: str = "attached",
    actor: str = "system",
) -> bool:
    if not creative_id or not campaign_id:
        return False
    now = datetime.now(timezone.utc).isoformat()
    conn = db_connect()
    db_init(conn)
    try:
        conn.execute(
            """
            INSERT INTO creative_campaign_links (
                creative_id, campaign_id, ad_account_id, relation_type, created_by, created_at
            ) VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(creative_id, campaign_id) DO UPDATE SET
                ad_account_id = excluded.ad_account_id,
                relation_type = excluded.relation_type,
                created_by = excluded.created_by,
                created_at = excluded.created_at
            """,
            (
                creative_id,
                campaign_id,
                normalize_account_id(account_id or "") if account_id else None,
                relation_type,
                actor,
                now,
            ),
        )
        db_log_action(
            conn=conn,
            action="creative_campaign_link",
            entity_type="creative_campaign_link",
            entity_id=f"{creative_id}:{campaign_id}",
            ad_account_id=account_id or ACCOUNT_ID or None,
            status="success",
            detail=json.dumps({"relation_type": relation_type}),
            actor=actor,
        )
        conn.commit()
        return True
    except sqlite3.DatabaseError:
        conn.rollback()
        return False
    finally:
        conn.close()


def db_creative_campaign_links(creative_id: str | None = None, account_id: str | None = None, limit: int = 500) -> list[sqlite3.Row]:
    conn = db_connect()
    db_init(conn)
    where = []
    args: list[object] = []
    if creative_id:
        where.append("l.creative_id = ?")
        args.append(creative_id)
    if account_id:
        where.append("l.ad_account_id = ?")
        args.append(normalize_account_id(account_id))
    where_sql = ("WHERE " + " AND ".join(where)) if where else ""
    rows = conn.execute(
        f"""
        SELECT
            l.creative_id,
            c.name AS creative_name,
            l.campaign_id,
            cp.name AS campaign_name,
            l.ad_account_id,
            l.relation_type,
            l.created_by,
            l.created_at
        FROM creative_campaign_links l
        LEFT JOIN creatives c ON c.id = l.creative_id
        LEFT JOIN campaigns cp ON cp.id = l.campaign_id
        {where_sql}
        ORDER BY l.created_at DESC
        LIMIT ?
        """,
        (*args, limit),
    ).fetchall()
    conn.close()
    return rows


def db_validate_creative(creative_id: str, account_id: str | None = None) -> dict:
    conn = db_connect()
    db_init(conn)
    args: list[object] = [creative_id]
    query = """
        SELECT id, ad_account_id, name, page_id, link_url, status, version, metadata_json, updated_at
        FROM creatives
        WHERE id = ?
    """
    if account_id:
        query += " AND ad_account_id = ?"
        args.append(normalize_account_id(account_id))
    row = conn.execute(query, tuple(args)).fetchone()
    if not row:
        conn.close()
        return {"ok": False, "errors": ["creative not found"], "warnings": [], "checks": {}}

    checks = {
        "has_name": bool(str(row["name"] or "").strip()),
        "has_page_id": bool(str(row["page_id"] or "").strip()),
        "has_link_url": bool(str(row["link_url"] or "").strip()),
        "status_allowed": str(row["status"] or "") in {"draft", "review", "approved", "rejected", "imported"},
        "version_positive": int(row["version"] or 0) >= 1,
    }
    errors = []
    if not checks["has_name"]:
        errors.append("missing name")
    if not checks["has_page_id"]:
        errors.append("missing page_id")
    if not checks["has_link_url"]:
        errors.append("missing link_url")
    if not checks["status_allowed"]:
        errors.append("invalid status")
    if not checks["version_positive"]:
        errors.append("invalid version")

    links = conn.execute(
        "SELECT campaign_id FROM creative_campaign_links WHERE creative_id = ? LIMIT 10",
        (creative_id,),
    ).fetchall()
    warnings = []
    if not links:
        warnings.append("creative has no campaign linkage")

    conn.close()
    return {
        "ok": len(errors) == 0,
        "errors": errors,
        "warnings": warnings,
        "checks": checks,
        "linked_campaigns": [str(r["campaign_id"]) for r in links],
    }


def sync_entities_to_db(
    pixel_account_limit: int | None = None,
    include_pages: bool = True,
    include_pixels: bool = True,
) -> dict:
    """Sync businesses, ad accounts, pages, and pixels from Meta API to SQLite."""
    now = datetime.now(timezone.utc).isoformat()
    conn = db_connect()
    db_init(conn)

    print("Sync: fetching businesses...")
    businesses = api_get_all("me/businesses", params={"fields": "id,name,verification_status", "limit": 200})
    print(f"Sync: businesses fetched: {len(businesses)}")
    print("Sync: fetching ad accounts...")
    accounts = api_get_all(
        "me/adaccounts",
        params={
            "fields": "id,account_id,name,account_status,currency,timezone_name,business{id,name}",
            "limit": 200,
        },
    )
    print(f"Sync: ad accounts fetched: {len(accounts)}")
    pages: list[dict] = []
    if include_pages:
        print("Sync: fetching pages...")
        pages = api_get_all("me/accounts", params={"fields": "id,name,category", "limit": 25}, max_pages=100)
        print(f"Sync: pages fetched: {len(pages)}")
    else:
        print("Sync: skipping pages fetch (--skip-pages)")

    business_rows = {}
    for b in businesses:
        bid = str(b.get("id", ""))
        if bid:
            business_rows[bid] = (
                bid,
                b.get("name", ""),
                b.get("verification_status", ""),
                now,
            )

    account_rows = []
    for a in accounts:
        aid = normalize_account_id(str(a.get("id", "")))
        if not aid:
            continue
        business = a.get("business") if isinstance(a.get("business"), dict) else {}
        bid = str(business.get("id", "") or "")
        bname = str(business.get("name", "") or a.get("business_name", ""))
        if bid and bid not in business_rows:
            business_rows[bid] = (bid, bname, "", now)
        account_rows.append(
            (
                aid,
                str(a.get("account_id", "")),
                a.get("name", ""),
                int(a.get("account_status", 0) or 0),
                a.get("currency", ""),
                a.get("timezone_name", ""),
                bid,
                bname,
                now,
            )
        )

    page_rows = [
        (str(p.get("id", "")), p.get("name", ""), p.get("category", ""), now)
        for p in pages
        if p.get("id")
    ]

    pixel_rows = []
    if include_pixels:
        pixel_scan_accounts = account_rows[:pixel_account_limit] if pixel_account_limit is not None else account_rows

        print(f"Sync: fetching pixels across {len(pixel_scan_accounts)} account(s)...")
        for idx, account in enumerate(pixel_scan_accounts, start=1):
            aid = account[0]
            if idx % 25 == 0:
                print(f"  Pixel sync progress: {idx}/{len(pixel_scan_accounts)} accounts")
            pixels = api_get_all(
                f"{aid}/adspixels",
                params={"fields": "id,name,code,business{id,name},owner_ad_account{id}", "limit": 200},
                max_pages=20,
            )
            for px in pixels:
                pid = str(px.get("id", ""))
                if not pid:
                    continue
                business = px.get("business") if isinstance(px.get("business"), dict) else {}
                bid = str(business.get("id", ""))
                bname = str(business.get("name", ""))
                if bid and bid not in business_rows:
                    business_rows[bid] = (bid, bname, "", now)
                owner = px.get("owner_ad_account") if isinstance(px.get("owner_ad_account"), dict) else {}
                owner_aid = normalize_account_id(str(owner.get("id", "") or aid))
                pixel_rows.append((pid, px.get("name", ""), px.get("code", ""), owner_aid, bid, bname, now))
    else:
        print("Sync: skipping pixel fetch (--skip-pixels)")

    conn.executemany(
        """
        INSERT INTO businesses (id, name, verification_status, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            verification_status = excluded.verification_status,
            updated_at = excluded.updated_at
        """,
        list(business_rows.values()),
    )
    conn.executemany(
        """
        INSERT INTO ad_accounts (id, account_id, name, account_status, currency, timezone_name, business_id, business_name, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            account_id = excluded.account_id,
            name = excluded.name,
            account_status = excluded.account_status,
            currency = excluded.currency,
            timezone_name = excluded.timezone_name,
            business_id = excluded.business_id,
            business_name = excluded.business_name,
            updated_at = excluded.updated_at
        """,
        account_rows,
    )
    conn.executemany(
        """
        INSERT INTO pages (id, name, category, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            category = excluded.category,
            updated_at = excluded.updated_at
        """,
        page_rows,
    )
    conn.executemany(
        """
        INSERT INTO pixels (id, name, code, owner_ad_account_id, business_id, business_name, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            code = excluded.code,
            owner_ad_account_id = excluded.owner_ad_account_id,
            business_id = excluded.business_id,
            business_name = excluded.business_name,
            updated_at = excluded.updated_at
        """,
        pixel_rows,
    )

    db_set_state(conn, "last_sync_at", now)
    db_set_state(conn, "businesses_count", str(len(business_rows)))
    db_set_state(conn, "ad_accounts_count", str(len(account_rows)))
    db_set_state(conn, "pages_count", str(len(page_rows)))
    db_set_state(conn, "pixels_count", str(len(pixel_rows)))
    db_set_state(conn, "sync_include_pages", str(include_pages).lower())
    db_set_state(conn, "sync_include_pixels", str(include_pixels).lower())
    db_log_action(
        conn=conn,
        action="sync_entities",
        entity_type="catalog",
        entity_id=None,
        ad_account_id=ACCOUNT_ID or None,
        status="success",
        detail=json.dumps(
            {
                "businesses": len(business_rows),
                "ad_accounts": len(account_rows),
                "pages": len(page_rows),
                "pixels": len(pixel_rows),
                "pixel_account_limit": pixel_account_limit,
                "include_pages": include_pages,
                "include_pixels": include_pixels,
            }
        ),
    )
    conn.commit()
    conn.close()

    return {
        "businesses": len(business_rows),
        "ad_accounts": len(account_rows),
        "pages": len(page_rows),
        "pixels": len(pixel_rows),
        "db_path": str(DB_PATH),
    }


def db_list_accounts() -> list[sqlite3.Row]:
    conn = db_connect()
    db_init(conn)
    rows = conn.execute(
        """
        SELECT id, name, currency, timezone_name, business_name, account_status
        FROM ad_accounts
        ORDER BY name COLLATE NOCASE
        """
    ).fetchall()
    conn.close()
    return rows


def db_list_businesses() -> list[sqlite3.Row]:
    conn = db_connect()
    db_init(conn)
    rows = conn.execute(
        "SELECT id, name, verification_status, updated_at FROM businesses ORDER BY name COLLATE NOCASE"
    ).fetchall()
    conn.close()
    return rows


def db_list_pages() -> list[sqlite3.Row]:
    conn = db_connect()
    db_init(conn)
    rows = conn.execute(
        "SELECT id, name, category FROM pages ORDER BY name COLLATE NOCASE"
    ).fetchall()
    conn.close()
    return rows


def db_list_pixels(account_id: str | None = None) -> list[sqlite3.Row]:
    conn = db_connect()
    db_init(conn)
    if account_id:
        rows = conn.execute(
            """
            SELECT id, name, business_name, owner_ad_account_id
            FROM pixels
            WHERE owner_ad_account_id = ?
            ORDER BY name COLLATE NOCASE
            """,
            (normalize_account_id(account_id),),
        ).fetchall()
    else:
        rows = conn.execute(
            """
            SELECT id, name, business_name, owner_ad_account_id
            FROM pixels
            ORDER BY name COLLATE NOCASE
            """
        ).fetchall()
    conn.close()
    return rows


def db_list_campaigns(account_id: str | None = None, limit: int = 200) -> list[sqlite3.Row]:
    conn = db_connect()
    db_init(conn)
    if account_id:
        rows = conn.execute(
            """
            SELECT id, ad_account_id, name, objective, status, effective_status, created_time, updated_at
            FROM campaigns
            WHERE ad_account_id = ?
            ORDER BY updated_at DESC
            LIMIT ?
            """,
            (normalize_account_id(account_id), limit),
        ).fetchall()
    else:
        rows = conn.execute(
            """
            SELECT id, ad_account_id, name, objective, status, effective_status, created_time, updated_at
            FROM campaigns
            ORDER BY updated_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    conn.close()
    return rows


def db_list_creatives(account_id: str | None = None, limit: int = 500) -> list[sqlite3.Row]:
    conn = db_connect()
    db_init(conn)
    if account_id:
        rows = conn.execute(
            """
            SELECT id, ad_account_id, name, page_id, link_url, status, version, metadata_json, updated_at
            FROM creatives
            WHERE ad_account_id = ?
            ORDER BY updated_at DESC
            LIMIT ?
            """,
            (normalize_account_id(account_id), limit),
        ).fetchall()
    else:
        rows = conn.execute(
            """
            SELECT id, ad_account_id, name, page_id, link_url, status, version, metadata_json, updated_at
            FROM creatives
            ORDER BY updated_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
    conn.close()
    return rows


def db_update_creative_status(creative_id: str, status: str, account_id: str | None = None) -> bool:
    """Update creative approval status and audit the change."""
    if status not in {"draft", "review", "approved", "rejected"}:
        return False
    conn = db_connect()
    db_init(conn)
    params: list[str] = [status, datetime.now(timezone.utc).isoformat(), creative_id]
    query = "UPDATE creatives SET status = ?, updated_at = ? WHERE id = ?"
    if account_id:
        query += " AND ad_account_id = ?"
        params.append(normalize_account_id(account_id))
    cur = conn.execute(query, tuple(params))
    updated = cur.rowcount > 0
    db_log_action(
        conn=conn,
        action="creative_status_update",
        entity_type="creative",
        entity_id=creative_id,
        ad_account_id=account_id or ACCOUNT_ID or None,
        status="success" if updated else "failure",
        detail=json.dumps({"status": status}),
    )
    conn.commit()
    conn.close()
    return updated


def fetch_campaigns_api(account_id: str | None = None, limit: int = 200) -> list[dict]:
    aid = normalize_account_id(account_id or ACCOUNT_ID)
    if not aid:
        return []
    rows = api_get_all(
        f"{aid}/campaigns",
        params={
            "fields": "id,name,status,effective_status,objective,daily_budget,lifetime_budget,start_time,created_time",
            "limit": min(200, max(1, limit)),
        },
        max_pages=20,
    )
    for row in rows:
        row["ad_account_id"] = aid
    return rows


def fetch_creatives_api(account_id: str | None = None, limit: int = 500) -> list[dict]:
    aid = normalize_account_id(account_id or ACCOUNT_ID)
    if not aid:
        return []
    rows = api_get_all(
        f"{aid}/adcreatives",
        params={
            "fields": "id,name,object_story_spec,asset_feed_spec",
            "limit": min(500, max(1, limit)),
        },
        max_pages=20,
    )
    for row in rows:
        row["ad_account_id"] = aid
    return rows


def sync_campaigns_to_db(account_limit: int | None = None, account_id: str | None = None) -> dict:
    """Sync campaign catalog for one or many accounts into local DB."""
    def row_id(v: object) -> str:
        if isinstance(v, dict):
            return normalize_account_id(str(v.get("id", "")))
        try:
            return normalize_account_id(str(v["id"]))  # sqlite3.Row supports key access
        except Exception:
            return ""

    conn = db_connect()
    db_init(conn)
    now = datetime.now(timezone.utc).isoformat()

    targets: list[str] = []
    if account_id:
        targets = [normalize_account_id(account_id)]
    else:
        account_rows = db_list_accounts()
        if not account_rows:
            discovered = list_accessible_accounts()
            account_rows = [{"id": normalize_account_id(str(a.get("id", "")))} for a in discovered if a.get("id")]
        targets = [rid for rid in (row_id(a) for a in account_rows) if rid]
        if account_limit is not None:
            targets = targets[:account_limit]

    upserts = 0
    scanned_accounts = 0
    for aid in targets:
        campaigns = fetch_campaigns_api(aid, limit=200)
        scanned_accounts += 1
        rows = [
            (
                str(c.get("id", "")),
                aid,
                c.get("name", ""),
                c.get("objective", ""),
                c.get("status", ""),
                c.get("effective_status", ""),
                c.get("created_time", ""),
                now,
            )
            for c in campaigns
            if c.get("id")
        ]
        if rows:
            conn.executemany(
                """
                INSERT INTO campaigns (id, ad_account_id, name, objective, status, effective_status, created_time, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    ad_account_id = excluded.ad_account_id,
                    name = excluded.name,
                    objective = excluded.objective,
                    status = excluded.status,
                    effective_status = excluded.effective_status,
                    created_time = excluded.created_time,
                    updated_at = excluded.updated_at
                """,
                rows,
            )
            upserts += len(rows)

    db_set_state(conn, "last_campaign_sync_at", now)
    db_set_state(conn, "campaigns_synced_accounts", str(scanned_accounts))
    db_set_state(conn, "campaigns_upserted_last_run", str(upserts))
    db_log_action(
        conn=conn,
        action="sync_campaigns",
        entity_type="campaign",
        entity_id=None,
        ad_account_id=account_id or ACCOUNT_ID or None,
        status="success",
        detail=json.dumps(
            {
                "scanned_accounts": scanned_accounts,
                "upserts": upserts,
                "account_limit": account_limit,
                "account_id": normalize_account_id(account_id) if account_id else None,
            }
        ),
    )
    conn.commit()
    conn.close()

    return {"scanned_accounts": scanned_accounts, "upserts": upserts, "last_campaign_sync_at": now}


def sync_creatives_to_db(account_limit: int | None = None, account_id: str | None = None) -> dict:
    """Sync creative catalog for one or many accounts into local DB."""
    def row_id(v: object) -> str:
        if isinstance(v, dict):
            return normalize_account_id(str(v.get("id", "")))
        try:
            return normalize_account_id(str(v["id"]))  # sqlite3.Row supports key access
        except Exception:
            return ""

    conn = db_connect()
    db_init(conn)
    now = datetime.now(timezone.utc).isoformat()

    targets: list[str] = []
    if account_id:
        targets = [normalize_account_id(account_id)]
    else:
        account_rows = db_list_accounts()
        if not account_rows:
            discovered = list_accessible_accounts()
            account_rows = [{"id": normalize_account_id(str(a.get("id", "")))} for a in discovered if a.get("id")]
        targets = [rid for rid in (row_id(a) for a in account_rows) if rid]
        if account_limit is not None:
            targets = targets[:account_limit]

    upserts = 0
    scanned_accounts = 0
    for aid in targets:
        creatives = fetch_creatives_api(aid, limit=500)
        scanned_accounts += 1
        rows = []
        for c in creatives:
            cid = str(c.get("id", ""))
            if not cid:
                continue
            object_story = c.get("object_story_spec") if isinstance(c.get("object_story_spec"), dict) else {}
            page_id = str(object_story.get("page_id", "") or "")
            asset_feed = c.get("asset_feed_spec") if isinstance(c.get("asset_feed_spec"), dict) else {}
            link_url = ""
            link_urls = asset_feed.get("link_urls") if isinstance(asset_feed.get("link_urls"), list) else []
            if link_urls and isinstance(link_urls[0], dict):
                link_url = str(link_urls[0].get("website_url", "") or "")
            rows.append((cid, aid, c.get("name", ""), page_id, link_url, "imported", 1, json.dumps({}), now))

        if rows:
            conn.executemany(
                """
                INSERT INTO creatives (id, ad_account_id, name, page_id, link_url, status, version, metadata_json, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    ad_account_id = excluded.ad_account_id,
                    name = excluded.name,
                    page_id = excluded.page_id,
                    link_url = excluded.link_url,
                    status = CASE WHEN creatives.status IN ('approved','rejected') THEN creatives.status ELSE excluded.status END,
                    updated_at = excluded.updated_at
                """,
                rows,
            )
            upserts += len(rows)

    db_set_state(conn, "last_creative_sync_at", now)
    db_set_state(conn, "creatives_synced_accounts", str(scanned_accounts))
    db_set_state(conn, "creatives_upserted_last_run", str(upserts))
    db_log_action(
        conn=conn,
        action="sync_creatives",
        entity_type="creative",
        entity_id=None,
        ad_account_id=account_id or ACCOUNT_ID or None,
        status="success",
        detail=json.dumps(
            {
                "scanned_accounts": scanned_accounts,
                "upserts": upserts,
                "account_limit": account_limit,
                "account_id": normalize_account_id(account_id) if account_id else None,
            }
        ),
    )
    conn.commit()
    conn.close()

    return {"scanned_accounts": scanned_accounts, "upserts": upserts, "last_creative_sync_at": now}


def db_summary() -> dict:
    conn = db_connect()
    db_init(conn)
    counts = {
        "businesses": conn.execute("SELECT COUNT(*) FROM businesses").fetchone()[0],
        "ad_accounts": conn.execute("SELECT COUNT(*) FROM ad_accounts").fetchone()[0],
        "pages": conn.execute("SELECT COUNT(*) FROM pages").fetchone()[0],
        "pixels": conn.execute("SELECT COUNT(*) FROM pixels").fetchone()[0],
        "campaigns": conn.execute("SELECT COUNT(*) FROM campaigns").fetchone()[0],
        "creatives": conn.execute("SELECT COUNT(*) FROM creatives").fetchone()[0],
        "creative_campaign_links": conn.execute("SELECT COUNT(*) FROM creative_campaign_links").fetchone()[0],
        "api_keys": conn.execute("SELECT COUNT(*) FROM api_keys").fetchone()[0],
        "auth_sessions": conn.execute("SELECT COUNT(*) FROM auth_sessions").fetchone()[0],
        "action_logs": conn.execute("SELECT COUNT(*) FROM action_logs").fetchone()[0],
        "last_sync_at": None,
    }
    last_sync = conn.execute("SELECT value FROM sync_state WHERE key = 'last_sync_at'").fetchone()
    if last_sync:
        counts["last_sync_at"] = last_sync[0]
    conn.close()
    return counts


# ---------------------------------------------------------------------------
# Image upload
# ---------------------------------------------------------------------------

def upload_image(image_path: Path) -> str | None:
    """Upload a single image and return its hash."""
    print(f"  Uploading {image_path.name}...")

    with open(image_path, "rb") as f:
        result = api_request(
            "POST",
            f"{ACCOUNT_ID}/adimages",
            files={"filename": (image_path.name, f)},
        )

    if result and "images" in result:
        # Response: {"images": {"filename": {"hash": "...", "url": "..."}}}
        for _name, img_data in result["images"].items():
            image_hash = img_data.get("hash")
            print(f"    Hash: {image_hash}")
            return image_hash

    print(f"    Failed to upload {image_path.name}")
    return None


def upload_images_from_directory(directory: Path) -> dict:
    """Upload all images from a directory. Returns {filename: image_hash}."""
    image_extensions = {".png", ".jpg", ".jpeg", ".webp"}
    image_files = sorted(
        p for p in directory.iterdir()
        if p.suffix.lower() in image_extensions and p.is_file()
    )

    if not image_files:
        print(f"  No images found in {directory}")
        return {}

    print(f"Uploading {len(image_files)} images from {directory}...")

    hashes = {}
    for img_path in image_files:
        h = upload_image(img_path)
        if h:
            hashes[img_path.name] = h

    print(f"  Uploaded {len(hashes)}/{len(image_files)} images")
    return hashes


# ---------------------------------------------------------------------------
# Campaign creation
# ---------------------------------------------------------------------------

def create_campaign(name: str, objective: str = "OUTCOME_SALES") -> str | None:
    """Create a campaign in PAUSED state. Returns campaign ID."""
    print(f"Creating campaign: {name}")

    result = api_request(
        "POST",
        f"{ACCOUNT_ID}/campaigns",
        data={
            "name": name,
            "objective": objective,
            "status": "PAUSED",
            "special_ad_categories": "[]",
        },
    )

    if result and "id" in result:
        campaign_id = result["id"]
        print(f"  Campaign ID: {campaign_id}")
        conn = db_connect()
        db_init(conn)
        db_log_action(
            conn=conn,
            action="create_campaign",
            entity_type="campaign",
            entity_id=campaign_id,
            ad_account_id=ACCOUNT_ID,
            status="success",
            detail=json.dumps({"name": name, "objective": objective}),
        )
        conn.commit()
        conn.close()
        return campaign_id

    return None


def create_adset(
    campaign_id: str,
    name: str,
    daily_budget: int,
    targeting: dict,
    optimization_goal: str = "OFFSITE_CONVERSIONS",
    billing_event: str = "IMPRESSIONS",
    bid_strategy: str = "LOWEST_COST_WITHOUT_CAP",
    pixel_id: str | None = None,
) -> str | None:
    """Create an ad set in PAUSED state. daily_budget is in cents."""
    print(f"Creating ad set: {name} (${daily_budget / 100:.2f}/day)")

    data = {
        "campaign_id": campaign_id,
        "name": name,
        "daily_budget": str(daily_budget),
        "optimization_goal": optimization_goal,
        "billing_event": billing_event,
        "bid_strategy": bid_strategy,
        "targeting": json.dumps(targeting),
        "status": "PAUSED",
    }

    if pixel_id:
        data["promoted_object"] = json.dumps({"pixel_id": pixel_id})

    result = api_request("POST", f"{ACCOUNT_ID}/adsets", data=data)

    if result and "id" in result:
        adset_id = result["id"]
        print(f"  Ad Set ID: {adset_id}")
        return adset_id

    return None


def create_creative(
    name: str,
    image_hashes: list[str],
    primary_texts: list[str],
    headlines: list[str],
    descriptions: list[str],
    link_url: str,
    call_to_action_type: str = "SHOP_NOW",
    url_parameters: str = "",
    page_id: str | None = None,
) -> str | None:
    """Create an Advantage+ creative with asset_feed_spec for flexible format."""
    print(f"Creating creative: {name}")

    # Build asset_feed_spec for Advantage+ Creative
    images = [{"hash": h} for h in image_hashes]
    bodies = [{"text": t} for t in primary_texts]
    titles = [{"text": h} for h in headlines]
    descs = [{"text": d} for d in descriptions]
    link_urls = [{"website_url": link_url}]

    cta = [{"type": call_to_action_type}]

    asset_feed_spec = {
        "images": images,
        "bodies": bodies,
        "titles": titles,
        "descriptions": descs,
        "link_urls": link_urls,
        "call_to_action_types": cta,
        "ad_formats": ["SINGLE_IMAGE"],
    }

    if url_parameters:
        asset_feed_spec["link_urls"] = [
            {"website_url": link_url, "display_url": link_url}
        ]

    data = {
        "name": name,
        "asset_feed_spec": json.dumps(asset_feed_spec),
        "degrees_of_freedom_spec": json.dumps({
            "creative_features_spec": {
                "standard_enhancements": {"enroll_status": "OPT_IN"}
            }
        }),
    }

    if url_parameters:
        data["url_tags"] = url_parameters

    if page_id:
        data["object_story_spec"] = json.dumps({
            "page_id": page_id,
        })

    result = api_request("POST", f"{ACCOUNT_ID}/adcreatives", data=data)

    if result and "id" in result:
        creative_id = result["id"]
        print(f"  Creative ID: {creative_id}")
        return creative_id

    return None


def create_ad(name: str, adset_id: str, creative_id: str) -> str | None:
    """Create an ad linking creative to ad set. PAUSED state."""
    print(f"Creating ad: {name}")

    result = api_request(
        "POST",
        f"{ACCOUNT_ID}/ads",
        data={
            "name": name,
            "adset_id": adset_id,
            "creative": json.dumps({"creative_id": creative_id}),
            "status": "PAUSED",
        },
    )

    if result and "id" in result:
        ad_id = result["id"]
        print(f"  Ad ID: {ad_id}")
        return ad_id

    return None


# ---------------------------------------------------------------------------
# Config validation & orchestration
# ---------------------------------------------------------------------------

def validate_config(config: dict) -> list[str]:
    """Pre-publish validation. Returns list of error messages (empty = valid)."""
    errors = []

    # Campaign
    campaign = config.get("campaign", {})
    if not campaign.get("name"):
        errors.append("campaign.name is required")

    # Ad sets
    adsets = config.get("adsets", [])
    if not adsets:
        errors.append("At least one ad set is required")

    for i, adset in enumerate(adsets):
        if not adset.get("name"):
            errors.append(f"adsets[{i}].name is required")
        budget = adset.get("daily_budget", 0)
        if budget < 100:
            errors.append(f"adsets[{i}].daily_budget must be >= 100 cents ($1.00)")
        if not adset.get("targeting"):
            errors.append(f"adsets[{i}].targeting is required")

    # Creative
    creative = config.get("creative", {})
    if not creative.get("primary_texts"):
        errors.append("creative.primary_texts is required (at least 1)")
    if not creative.get("headlines"):
        errors.append("creative.headlines is required (at least 1)")
    if not creative.get("link_url"):
        errors.append("creative.link_url is required")
    if not creative.get("images_directory") and not creative.get("image_hashes"):
        errors.append("creative.images_directory or creative.image_hashes is required")

    return errors


def publish_from_config(config_path: Path) -> bool:
    """Orchestrate full campaign publish from JSON config."""
    print(f"Loading config: {config_path}")

    with open(config_path) as f:
        config = json.load(f)

    # Validate
    errors = validate_config(config)
    if errors:
        print("\nConfig validation failed:")
        for err in errors:
            print(f"  - {err}")
        return False

    campaign_cfg = config["campaign"]
    adsets_cfg = config["adsets"]
    creative_cfg = config["creative"]

    print(f"\n{'='*60}")
    print("PUBLISHING CAMPAIGN")
    print(f"{'='*60}")
    print(f"  Campaign: {campaign_cfg['name']}")
    print(f"  Ad Sets:  {len(adsets_cfg)}")
    print(f"  Status:   All created PAUSED")
    print(f"{'='*60}\n")

    # Step 1: Upload images
    image_hashes = creative_cfg.get("image_hashes", [])
    if not image_hashes and creative_cfg.get("images_directory"):
        img_dir = Path(creative_cfg["images_directory"])
        if not img_dir.is_absolute():
            img_dir = config_path.parent / img_dir
        hash_map = upload_images_from_directory(img_dir)
        image_hashes = list(hash_map.values())

    if not image_hashes:
        print("Error: No images available for creative")
        return False

    # Step 2: Create campaign
    campaign_id = create_campaign(
        name=campaign_cfg["name"],
        objective=campaign_cfg.get("objective", "OUTCOME_SALES"),
    )
    if not campaign_id:
        return False

    # Step 3: Create creative
    creative_id = create_creative(
        name=f"{campaign_cfg['name']}-creative",
        image_hashes=image_hashes,
        primary_texts=creative_cfg["primary_texts"],
        headlines=creative_cfg["headlines"],
        descriptions=creative_cfg.get("descriptions", []),
        link_url=creative_cfg["link_url"],
        call_to_action_type=creative_cfg.get("call_to_action_type", "SHOP_NOW"),
        url_parameters=creative_cfg.get("url_parameters", ""),
        page_id=creative_cfg.get("page_id") or DEFAULT_PAGE_ID or None,
    )
    if not creative_id:
        return False

    # Step 4: Create ad sets + ads
    for adset_cfg in adsets_cfg:
        adset_id = create_adset(
            campaign_id=campaign_id,
            name=adset_cfg["name"],
            daily_budget=adset_cfg["daily_budget"],
            targeting=adset_cfg["targeting"],
            optimization_goal=adset_cfg.get("optimization_goal", "OFFSITE_CONVERSIONS"),
            billing_event=adset_cfg.get("billing_event", "IMPRESSIONS"),
            bid_strategy=adset_cfg.get("bid_strategy", "LOWEST_COST_WITHOUT_CAP"),
            pixel_id=adset_cfg.get("pixel_id") or DEFAULT_PIXEL_ID or None,
        )
        if not adset_id:
            print(f"  Warning: Failed to create ad set '{adset_cfg['name']}'")
            continue

        ad_id = create_ad(
            name=f"{adset_cfg['name']}-ad",
            adset_id=adset_id,
            creative_id=creative_id,
        )
        if not ad_id:
            print(f"  Warning: Failed to create ad for '{adset_cfg['name']}'")

    # Summary
    print(f"\n{'='*60}")
    print("PUBLISH COMPLETE")
    print(f"{'='*60}")
    print(f"  Campaign ID: {campaign_id}")
    print(f"  Status: PAUSED (review in Ads Manager before activating)")
    print(f"\n  To activate:")
    print(f"    uv run scripts/meta-ads-publish.py --resume {campaign_id}")
    print(f"{'='*60}")

    return True


# ---------------------------------------------------------------------------
# Campaign management
# ---------------------------------------------------------------------------

def list_campaigns() -> None:
    """List all campaigns with status, objective, id."""
    print("Fetching campaigns...")
    campaigns = fetch_campaigns_api(ACCOUNT_ID, limit=100)
    if not campaigns:
        print("  No campaigns found")
        return

    print(f"\n{'='*90}")
    print("META ADS CAMPAIGNS")
    print(f"{'='*90}")
    print(f"\n{'Name':<35} {'Status':<12} {'Objective':<20} {'ID':<20}")
    print(f"{'-'*35} {'-'*12} {'-'*20} {'-'*20}")

    for c in campaigns:
        name = c.get("name", "")[:34]
        status = c.get("effective_status", c.get("status", ""))
        objective = c.get("objective", "")
        cid = c.get("id", "")
        print(f"{name:<35} {status:<12} {objective:<20} {cid:<20}")

    print(f"\n  Total: {len(campaigns)} campaigns")
    print(f"{'='*90}")


def campaign_status(campaign_id: str) -> None:
    """Show campaign hierarchy: campaign → ad sets → ads."""
    print(f"Fetching status for campaign {campaign_id}...")

    # Campaign
    campaign = api_request(
        "GET",
        campaign_id,
        params={"fields": "id,name,status,effective_status,objective,daily_budget,created_time"},
    )
    if not campaign:
        print("  Campaign not found")
        return

    print(f"\n{'='*70}")
    print(f"CAMPAIGN: {campaign.get('name')}")
    print(f"{'='*70}")
    print(f"  ID:        {campaign.get('id')}")
    print(f"  Status:    {campaign.get('effective_status', campaign.get('status'))}")
    print(f"  Objective: {campaign.get('objective')}")
    print(f"  Created:   {campaign.get('created_time', 'N/A')}")

    # Ad sets
    adsets = api_request(
        "GET",
        f"{campaign_id}/adsets",
        params={
            "fields": "id,name,status,effective_status,daily_budget,optimization_goal,targeting",
            "limit": 50,
        },
    )

    if adsets and adsets.get("data"):
        print(f"\n  Ad Sets ({len(adsets['data'])}):")
        for adset in adsets["data"]:
            budget = int(adset.get("daily_budget", 0)) / 100
            print(f"    - {adset['name']} [{adset.get('effective_status', adset.get('status'))}] ${budget:.2f}/day")
            print(f"      ID: {adset['id']}")

            # Ads under this ad set
            ads = api_request(
                "GET",
                f"{adset['id']}/ads",
                params={
                    "fields": "id,name,status,effective_status,creative",
                    "limit": 50,
                },
            )
            if ads and ads.get("data"):
                for ad in ads["data"]:
                    print(f"      Ad: {ad['name']} [{ad.get('effective_status', ad.get('status'))}] ID: {ad['id']}")

    print(f"\n{'='*70}")


def toggle_campaign_status(campaign_id: str, status: str) -> bool:
    """Pause or resume a campaign."""
    action = "Pausing" if status == "PAUSED" else "Activating"
    print(f"{action} campaign {campaign_id}...")

    result = api_request(
        "POST",
        campaign_id,
        data={"status": status},
    )

    if result and result.get("success"):
        print(f"  Campaign {campaign_id} is now {status}")
        conn = db_connect()
        db_init(conn)
        db_log_action(
            conn=conn,
            action="toggle_campaign_status",
            entity_type="campaign",
            entity_id=campaign_id,
            ad_account_id=ACCOUNT_ID,
            status="success",
            detail=json.dumps({"target_status": status}),
        )
        conn.commit()
        conn.close()
        return True
    else:
        print(f"  Failed to update campaign status")
        conn = db_connect()
        db_init(conn)
        db_log_action(
            conn=conn,
            action="toggle_campaign_status",
            entity_type="campaign",
            entity_id=campaign_id,
            ad_account_id=ACCOUNT_ID,
            status="failure",
            detail=json.dumps({"target_status": status}),
        )
        conn.commit()
        conn.close()
        return False


# ---------------------------------------------------------------------------
# Check & setup
# ---------------------------------------------------------------------------

def print_accessible_accounts() -> None:
    """Print ad accounts accessible by token."""
    accounts = list_accessible_accounts()
    if not accounts:
        print("No accessible ad accounts found for this token.")
        return

    print(f"\n{'='*110}")
    print("ACCESSIBLE META AD ACCOUNTS")
    print(f"{'='*110}")
    print(f"{'Account Name':<40} {'Account ID':<20} {'Currency':<10} {'Timezone':<22} {'Business'}")
    print(f"{'-'*40} {'-'*20} {'-'*10} {'-'*22} {'-'*15}")
    for acc in accounts:
        aid = normalize_account_id(acc.get("id", ""))
        print(
            f"{acc.get('name', 'N/A')[:39]:<40} "
            f"{aid:<20} "
            f"{acc.get('currency', 'N/A'):<10} "
            f"{acc.get('timezone_name', 'N/A')[:21]:<22} "
            f"{acc.get('business_name', 'N/A')[:15]}"
        )
    print(f"\nTotal: {len(accounts)}")


def print_accounts_from_db() -> bool:
    """Print ad accounts from local DB. Returns True when data exists."""
    accounts = db_list_accounts()
    if not accounts:
        return False

    status_map = {
        1: "ACTIVE",
        2: "DISABLED",
        3: "UNSETTLED",
        7: "PENDING_RISK_REVIEW",
        8: "PENDING_SETTLEMENT",
        9: "IN_GRACE_PERIOD",
        100: "PENDING_CLOSURE",
        101: "CLOSED",
    }
    print(f"\n{'='*120}")
    print("AD ACCOUNTS (LOCAL DB)")
    print(f"{'='*120}")
    print(f"{'Account Name':<40} {'Account ID':<20} {'Status':<14} {'Currency':<10} {'Timezone':<22} {'Business'}")
    print(f"{'-'*40} {'-'*20} {'-'*14} {'-'*10} {'-'*22} {'-'*15}")
    for acc in accounts:
        print(
            f"{str(acc['name'] or 'N/A')[:39]:<40} "
            f"{acc['id']:<20} "
            f"{status_map.get(int(acc['account_status'] or 0), 'UNKNOWN'):<14} "
            f"{str(acc['currency'] or 'N/A'):<10} "
            f"{str(acc['timezone_name'] or 'N/A')[:21]:<22} "
            f"{str(acc['business_name'] or 'N/A')[:15]}"
        )
    print(f"\nTotal: {len(accounts)}")
    return True


def print_accessible_pages() -> None:
    """Print Facebook pages accessible by token."""
    pages = list_accessible_pages()
    if not pages:
        print("No accessible pages found for this token.")
        return

    print(f"\n{'='*90}")
    print("ACCESSIBLE FACEBOOK PAGES")
    print(f"{'='*90}")
    print(f"{'Page Name':<40} {'Page ID':<20} {'Category'}")
    print(f"{'-'*40} {'-'*20} {'-'*25}")
    for page in pages:
        print(
            f"{page.get('name', 'N/A')[:39]:<40} "
            f"{page.get('id', 'N/A'):<20} "
            f"{page.get('category', 'N/A')[:25]}"
        )
    print(f"\nTotal: {len(pages)}")


def print_pages_from_db() -> bool:
    """Print pages from local DB. Returns True when data exists."""
    pages = db_list_pages()
    if not pages:
        return False

    print(f"\n{'='*90}")
    print("FACEBOOK PAGES (LOCAL DB)")
    print(f"{'='*90}")
    print(f"{'Page Name':<40} {'Page ID':<20} {'Category'}")
    print(f"{'-'*40} {'-'*20} {'-'*25}")
    for page in pages:
        print(
            f"{str(page['name'] or 'N/A')[:39]:<40} "
            f"{page['id']:<20} "
            f"{str(page['category'] or 'N/A')[:25]}"
        )
    print(f"\nTotal: {len(pages)}")
    return True


def print_account_pixels() -> None:
    """Print pixels for current ad account."""
    pixels = list_pixels_for_account()
    if not pixels:
        print(f"No pixels found for account {ACCOUNT_ID}.")
        return

    print(f"\n{'='*100}")
    print(f"PIXELS FOR {ACCOUNT_ID}")
    print(f"{'='*100}")
    print(f"{'Pixel Name':<40} {'Pixel ID':<20} {'Business'}")
    print(f"{'-'*40} {'-'*20} {'-'*30}")
    for pixel in pixels:
        business = pixel.get("business", {}) if isinstance(pixel.get("business"), dict) else {}
        print(
            f"{pixel.get('name', 'N/A')[:39]:<40} "
            f"{pixel.get('id', 'N/A'):<20} "
            f"{str(business.get('name', 'N/A'))[:30]}"
        )
    print(f"\nTotal: {len(pixels)}")


def print_pixels_from_db(account_id: str | None = None) -> bool:
    """Print pixels from local DB. Returns True when data exists."""
    pixels = db_list_pixels(account_id)
    if not pixels:
        return False

    target = normalize_account_id(account_id) if account_id else "ALL ACCOUNTS"
    print(f"\n{'='*110}")
    print(f"PIXELS (LOCAL DB) - {target}")
    print(f"{'='*110}")
    print(f"{'Pixel Name':<40} {'Pixel ID':<20} {'Owner Account':<20} {'Business'}")
    print(f"{'-'*40} {'-'*20} {'-'*20} {'-'*20}")
    for pixel in pixels:
        print(
            f"{str(pixel['name'] or 'N/A')[:39]:<40} "
            f"{pixel['id']:<20} "
            f"{str(pixel['owner_ad_account_id'] or 'N/A')[:19]:<20} "
            f"{str(pixel['business_name'] or 'N/A')[:20]}"
        )
    print(f"\nTotal: {len(pixels)}")
    return True


def print_campaigns_from_db(account_id: str | None = None) -> bool:
    """Print campaigns from local DB."""
    campaigns = db_list_campaigns(account_id=account_id, limit=200)
    if not campaigns:
        return False

    print(f"\n{'='*110}")
    print("META ADS CAMPAIGNS (LOCAL DB)")
    print(f"{'='*110}")
    print(f"{'Name':<35} {'Status':<14} {'Objective':<20} {'Account':<20} {'ID'}")
    print(f"{'-'*35} {'-'*14} {'-'*20} {'-'*20} {'-'*20}")
    for c in campaigns:
        print(
            f"{str(c['name'] or '')[:34]:<35} "
            f"{str(c['effective_status'] or c['status'] or '')[:13]:<14} "
            f"{str(c['objective'] or '')[:19]:<20} "
            f"{str(c['ad_account_id'] or '')[:19]:<20} "
            f"{str(c['id'] or '')}"
        )
    print(f"\nTotal: {len(campaigns)} campaigns")
    return True

def check_credentials() -> None:
    """Verify API access and show account info."""
    print("Checking Meta Ads API access...\n")

    result = api_request(
        "GET",
        ACCOUNT_ID,
        params={"fields": "id,name,account_status,currency,timezone_name,amount_spent,balance"},
    )

    if not result:
        print("Failed to access ad account. Check your credentials.")
        conn = db_connect()
        db_init(conn)
        db_log_action(
            conn=conn,
            action="check_credentials",
            entity_type="ad_account",
            entity_id=ACCOUNT_ID or None,
            ad_account_id=ACCOUNT_ID or None,
            status="failure",
            detail="Unable to fetch account details from API",
        )
        conn.commit()
        conn.close()
        print("\nRun with --setup for configuration instructions:")
        print("  uv run scripts/meta-ads-publish.py --setup")
        sys.exit(1)

    status_map = {
        1: "ACTIVE",
        2: "DISABLED",
        3: "UNSETTLED",
        7: "PENDING_RISK_REVIEW",
        8: "PENDING_SETTLEMENT",
        9: "IN_GRACE_PERIOD",
        100: "PENDING_CLOSURE",
        101: "CLOSED",
    }

    account_status = status_map.get(result.get("account_status", 0), "UNKNOWN")
    spent = int(result.get("amount_spent", 0)) / 100

    print(f"  Account:  {result.get('name', 'N/A')}")
    print(f"  ID:       {result.get('id')}")
    print(f"  Status:   {account_status}")
    print(f"  Currency: {result.get('currency', 'N/A')}")
    print(f"  Timezone: {result.get('timezone_name', 'N/A')}")
    print(f"  Spent:    ${spent:,.2f}")
    print(f"\n  API access verified successfully.")
    conn = db_connect()
    db_init(conn)
    db_log_action(
        conn=conn,
        action="check_credentials",
        entity_type="ad_account",
        entity_id=result.get("id"),
        ad_account_id=result.get("id"),
        status="success",
        detail=json.dumps(
            {
                "name": result.get("name"),
                "status": account_status,
                "currency": result.get("currency"),
            }
        ),
    )
    conn.commit()
    conn.close()


def print_setup_guide() -> None:
    """Print credential setup instructions."""
    print("""
META ADS PUBLISH SETUP GUIDE
=============================

To use this script, you need:
1. META_ADS_ACCESS_TOKEN - System User token with ads_management permission
2. META_ADS_ACCOUNT_ID   - Optional default ad account ID (format: act_XXXXXXXXX)

STEP 1: Create a System User in Business Manager
-------------------------------------------------
1. Go to business.facebook.com/settings
2. Navigate to Users > System Users
3. Click "Add" to create a new System User
4. Set role to "Admin" (needed for ad management)

STEP 2: Generate an Access Token
---------------------------------
1. Click on the System User you created
2. Click "Generate New Token"
3. Select your app
4. Select these permissions:
   - ads_management (required - create/edit campaigns)
   - ads_read (required - read campaign data)
   - pages_read_engagement (for page-linked ads)
5. Click "Generate Token"
6. Copy and save the token securely

   Note: System User tokens don't expire (unlike user tokens).

STEP 3: Get Your Ad Account ID
-------------------------------
1. Go to business.facebook.com/settings
2. Navigate to Accounts > Ad Accounts
3. Your account ID is shown (format: act_XXXXXXXXX)
4. Make sure the System User is assigned to this ad account

STEP 4: Add to .env
--------------------
META_ADS_ACCESS_TOKEN=your_system_user_token
META_ADS_ACCOUNT_ID=act_XXXXXXXXX

STEP 5: Verify
--------------
uv run scripts/meta-ads-publish.py --check

MULTI-ACCOUNT DISCOVERY (RECOMMENDED)
-------------------------------------
uv run scripts/meta-ads-publish.py --list-accounts
uv run scripts/meta-ads-publish.py --list-pages
uv run scripts/meta-ads-publish.py --list-pixels --account-id act_XXXXXXXXX

You can switch account per command using --account-id instead of editing .env.

CONFIG FILE FORMAT
==================
Create a JSON config to publish a full campaign:

{
  "campaign": {
    "name": "my-campaign-name",
    "objective": "OUTCOME_SALES"
  },
  "adsets": [
    {
      "name": "Broad-25-54",
      "daily_budget": 7500,
      "targeting": {
        "age_min": 25,
        "age_max": 54,
        "genders": [0],
        "geo_locations": {"countries": ["US"]},
        "publisher_platforms": ["facebook", "instagram"]
      },
      "optimization_goal": "OFFSITE_CONVERSIONS"
    }
  ],
  "creative": {
    "images_directory": "./path/to/images/",
    "primary_texts": ["Your primary text 1", "Your primary text 2"],
    "headlines": ["Headline 1", "Headline 2"],
    "descriptions": ["Description 1"],
    "link_url": "https://yoursite.com/landing-page",
    "url_parameters": "utm_source=meta&utm_medium=paid-social&utm_campaign=my-campaign",
    "call_to_action_type": "SHOP_NOW"
  }
}

Budget is in CENTS (7500 = $75.00/day).
All objects are created PAUSED. Review in Ads Manager before activating.
""")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(
        description="Meta Ads Campaign Publisher",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  uv run scripts/meta-ads-publish.py --setup
  uv run scripts/meta-ads-publish.py --sync-entities
  uv run scripts/meta-ads-publish.py --sync-campaigns
  uv run scripts/meta-ads-publish.py --sync-creatives
  uv run scripts/meta-ads-publish.py --db-summary
  uv run scripts/meta-ads-publish.py --list-accounts
  uv run scripts/meta-ads-publish.py --list-pages
  uv run scripts/meta-ads-publish.py --list-pixels --account-id act_123
  uv run scripts/meta-ads-publish.py --check
  uv run scripts/meta-ads-publish.py --upload-images ./ads/images/
  uv run scripts/meta-ads-publish.py --publish campaign-config.json
  uv run scripts/meta-ads-publish.py --list
  uv run scripts/meta-ads-publish.py --status 12345678
  uv run scripts/meta-ads-publish.py --pause 12345678
  uv run scripts/meta-ads-publish.py --resume 12345678
        """,
    )

    parser.add_argument("--setup", action="store_true", help="Show setup guide")
    parser.add_argument("--account-id", metavar="ACT_ID", help="Override active ad account for this run")
    parser.add_argument("--source", choices=["db", "api"], default="db", help="Data source for list commands (default: db)")
    parser.add_argument("--sync-entities", action="store_true", help="Sync businesses/accounts/pages/pixels into local SQLite DB")
    parser.add_argument("--sync-campaigns", action="store_true", help="Sync campaigns into local SQLite DB")
    parser.add_argument("--sync-creatives", action="store_true", help="Sync creatives into local SQLite DB")
    parser.add_argument("--pixel-account-limit", type=int, help="Limit number of accounts scanned for pixels during sync")
    parser.add_argument("--campaign-account-limit", type=int, help="Limit number of accounts scanned during --sync-campaigns")
    parser.add_argument("--creative-account-limit", type=int, help="Limit number of accounts scanned during --sync-creatives")
    parser.add_argument("--skip-pages", action="store_true", help="Skip pages sync during --sync-entities")
    parser.add_argument("--skip-pixels", action="store_true", help="Skip pixels sync during --sync-entities")
    parser.add_argument("--db-summary", action="store_true", help="Show local DB entity counts and last sync")
    parser.add_argument("--list-accounts", action="store_true", help="List ad accounts accessible by token")
    parser.add_argument("--list-pages", action="store_true", help="List Facebook pages accessible by token")
    parser.add_argument("--list-pixels", action="store_true", help="List pixels for active ad account")
    parser.add_argument("--check", action="store_true", help="Verify API access")
    parser.add_argument("--upload-images", metavar="DIR", help="Upload images from directory")
    parser.add_argument("--publish", metavar="CONFIG", help="Publish campaign from JSON config")
    parser.add_argument("--list", action="store_true", help="List campaigns")
    parser.add_argument("--list-creatives", action="store_true", help="List creatives")
    parser.add_argument("--status", metavar="CAMPAIGN_ID", help="Show campaign hierarchy status")
    parser.add_argument("--pause", metavar="CAMPAIGN_ID", help="Pause a campaign")
    parser.add_argument("--resume", metavar="CAMPAIGN_ID", help="Resume (activate) a campaign")

    args = parser.parse_args()

    if args.setup:
        print_setup_guide()
        return

    # All commands except --setup need access token.
    if not ACCESS_TOKEN:
        print("Error: Missing Meta Ads credentials")
        print("\nRequired environment variables:")
        print("  META_ADS_ACCESS_TOKEN - System User token")
        print("  META_ADS_ACCOUNT_ID   - Optional default ad account ID (act_XXXXXXXXX)")
        print("\nRun with --setup for configuration instructions:")
        print("  uv run scripts/meta-ads-publish.py --setup")
        sys.exit(1)

    if args.account_id:
        set_active_account(args.account_id)
    elif ACCOUNT_ID:
        set_active_account(ACCOUNT_ID)

    if args.sync_entities:
        summary = sync_entities_to_db(
            pixel_account_limit=args.pixel_account_limit,
            include_pages=not args.skip_pages,
            include_pixels=not args.skip_pixels,
        )
        print("Entity sync complete:")
        print(json.dumps(summary, indent=2))
        return
    if args.sync_campaigns:
        summary = sync_campaigns_to_db(
            account_limit=args.campaign_account_limit,
            account_id=ACCOUNT_ID or None,
        )
        print("Campaign sync complete:")
        print(json.dumps(summary, indent=2))
        return
    if args.sync_creatives:
        summary = sync_creatives_to_db(
            account_limit=args.creative_account_limit,
            account_id=ACCOUNT_ID or None,
        )
        print("Creative sync complete:")
        print(json.dumps(summary, indent=2))
        return
    if args.db_summary:
        print("Local entity DB summary:")
        print(json.dumps(db_summary(), indent=2))
        print(f"DB path: {DB_PATH}")
        return

    if args.list_accounts:
        if args.source == "db":
            if not print_accounts_from_db():
                print("No local account data found. Run --sync-entities first or use --source api.")
        else:
            print_accessible_accounts()
        return
    if args.list_pages:
        if args.source == "db":
            if not print_pages_from_db():
                print("No local page data found. Run --sync-entities first or use --source api.")
        else:
            print_accessible_pages()
        return
    if args.list_pixels:
        if args.source == "db":
            if not print_pixels_from_db(ACCOUNT_ID or None):
                print("No local pixel data found for this account. Run --sync-entities first or use --source api.")
        else:
            if not ACCOUNT_ID:
                print("Error: --list-pixels requires an ad account.")
                print("Set META_ADS_ACCOUNT_ID in .env or pass --account-id act_XXXXXXXXX")
                sys.exit(1)
            print_account_pixels()
        return
    if args.list_creatives:
        if args.source == "db":
            rows = db_list_creatives(ACCOUNT_ID or None, limit=500)
            if not rows:
                print("No local creative data found. Run --sync-creatives first or use --source api.")
            else:
                print(f"\n{'='*110}")
                print("META ADS CREATIVES (LOCAL DB)")
                print(f"{'='*110}")
                print(f"{'Name':<34} {'Creative ID':<20} {'Account':<20} {'Status':<10} {'Version':<8} {'Page ID':<16}")
                print(f"{'-'*34} {'-'*20} {'-'*20} {'-'*10} {'-'*8} {'-'*16}")
                for r in rows:
                    print(
                        f"{str(r['name'] or '')[:33]:<34} "
                        f"{str(r['id'] or ''):<20} "
                        f"{str(r['ad_account_id'] or '')[:19]:<20} "
                        f"{str(r['status'] or 'draft')[:9]:<10} "
                        f"{str(r['version'] or 1):<8} "
                        f"{str(r['page_id'] or '')[:15]:<16}"
                    )
                print(f"\nTotal: {len(rows)} creatives")
        else:
            rows = fetch_creatives_api(ACCOUNT_ID or None, limit=200)
            if not rows:
                print("No creatives found via API.")
            else:
                print(f"\n{'='*110}")
                print("META ADS CREATIVES (API)")
                print(f"{'='*110}")
                print(f"{'Name':<40} {'Creative ID':<20} {'Account':<20}")
                print(f"{'-'*40} {'-'*20} {'-'*20}")
                for r in rows:
                    print(
                        f"{str(r.get('name', ''))[:39]:<40} "
                        f"{str(r.get('id', '')):<20} "
                        f"{str(r.get('ad_account_id', ''))[:19]:<20}"
                    )
                print(f"\nTotal: {len(rows)} creatives")
        return

    # Remaining commands require active account context.
    if not ACCOUNT_ID:
        print("Error: Missing ad account context.")
        print("Set META_ADS_ACCOUNT_ID in .env or pass --account-id act_XXXXXXXXX")
        print("\nTip: discover available accounts first:")
        print("  uv run scripts/meta-ads-publish.py --list-accounts")
        sys.exit(1)

    if args.check:
        check_credentials()
    elif args.upload_images:
        img_dir = Path(args.upload_images)
        if not img_dir.is_dir():
            print(f"Error: {img_dir} is not a directory")
            sys.exit(1)
        hashes = upload_images_from_directory(img_dir)
        if hashes:
            print(f"\nImage hashes (for use in config):")
            print(json.dumps(hashes, indent=2))
    elif args.publish:
        config_path = Path(args.publish)
        if not config_path.exists():
            print(f"Error: Config file not found: {config_path}")
            sys.exit(1)
        success = publish_from_config(config_path)
        if not success:
            sys.exit(1)
    elif args.list:
        if args.source == "db":
            if not print_campaigns_from_db(ACCOUNT_ID or None):
                print("No local campaign data found. Run --sync-campaigns first or use --source api.")
        else:
            list_campaigns()
    elif args.status:
        campaign_status(args.status)
    elif args.pause:
        toggle_campaign_status(args.pause, "PAUSED")
    elif args.resume:
        toggle_campaign_status(args.resume, "ACTIVE")
    else:
        # Default: list campaigns
        if ACCESS_TOKEN and ACCOUNT_ID:
            list_campaigns()
        else:
            parser.print_help()


if __name__ == "__main__":
    main()
