# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "python-dotenv",
#   "requests",
# ]
# ///
"""
Meta Ads Control Plane API (local)

Lightweight HTTP API over the local entity catalog and sync operations.

Usage:
  uv run ~/.claude/skills/MetaAds/tools/ControlPlaneApi.py --host 127.0.0.1 --port 8787

Endpoints:
  GET  /health
  GET  /db/summary
  GET  /entities/businesses
  GET  /entities/ad-accounts
  GET  /entities/pages
  GET  /entities/pixels?account_id=act_123
  GET  /entities/creatives?account_id=act_123
  GET  /campaigns?account_id=act_123&source=db|api
  GET  /adsets?account_id=act_123&campaign_id=123
  GET  /ads?account_id=act_123&campaign_id=123&adset_id=456
  GET  /accounts/workspace?account_id=act_123
  GET  /logs/actions?limit=100
  POST /sync?pixel_account_limit=10&skip_pages=true&skip_pixels=false
  POST /accounts/seed?account_id=act_123
  POST /campaigns/sync?account_limit=10&account_id=act_123
  POST /campaigns/pause
  POST /campaigns/resume
  POST /creatives/review
  POST /creatives/approve
  POST /creatives/reject
  POST /reports/generate?account_id=act_123&days=7
  POST /reports/generate-scheduled?account_id=act_123
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import os
import secrets
import shlex
import subprocess
import sys
import tempfile
import threading
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

# Ensure sibling module import works regardless of cwd.
THIS_DIR = Path(__file__).resolve().parent
if str(THIS_DIR) not in sys.path:
    sys.path.insert(0, str(THIS_DIR))
UI_FILE = THIS_DIR / "ControlPlaneUI.html"

import Publish as meta  # noqa: E402
import Analytics as analytics  # noqa: E402
import ReportAutomation as reports  # noqa: E402

ROLE_ORDER = {"viewer": 0, "operator": 1, "admin": 2}
WRITE_ROLE_POLICY = {
    "/sync": "operator",
    "/accounts/seed": "operator",
    "/campaigns/sync": "operator",
    "/creatives/sync": "operator",
    "/reports/generate": "operator",
    "/reports/generate-scheduled": "operator",
    "/creatives/upload": "operator",
    "/creatives/review": "operator",
    "/creatives/approve": "admin",
    "/creatives/reject": "admin",
    "/creatives/link-campaign": "operator",
    "/creatives/validate": "operator",
    "/campaigns/pause": "admin",
    "/campaigns/resume": "admin",
    "/operator/command": "operator",
    "/chat/terminal": "operator",
    "/auth/keys/create": "admin",
    "/auth/keys/revoke": "admin",
    "/auth/session/revoke": "operator",
}
METRICS_LOCK = threading.Lock()
METRICS = {
    "requests_total": 0,
    "auth_unauthorized_total": 0,
    "auth_forbidden_total": 0,
    "rate_limited_total": 0,
    "guardrail_block_total": 0,
    "responses_total_by_status": {},
    "requests_total_by_route": {},
}
RATE_LIMIT_LOCK = threading.Lock()
RATE_LIMIT_STATE: dict[str, tuple[int, int]] = {}


def rows_to_dicts(rows):
    return [dict(r) for r in rows]


def bool_param(params: dict[str, list[str]], key: str, default: bool = False) -> bool:
    value = (params.get(key) or [str(default)])[0].strip().lower()
    return value in {"1", "true", "yes", "y", "on"}


class Handler(BaseHTTPRequestHandler):
    server_version = "MetaAdsControlPlane/1.0"

    def _metric_inc(self, key: str, amount: int = 1):
        with METRICS_LOCK:
            METRICS[key] = int(METRICS.get(key, 0)) + amount

    def _metric_inc_map(self, key: str, subkey: str, amount: int = 1):
        with METRICS_LOCK:
            m = METRICS.get(key)
            if not isinstance(m, dict):
                m = {}
                METRICS[key] = m
            m[subkey] = int(m.get(subkey, 0)) + amount

    def _mark_request(self, method: str, path: str):
        self._metric_inc("requests_total")
        self._metric_inc_map("requests_total_by_route", f"{method} {path}")

    def _send(self, status: int, payload: dict):
        self._metric_inc_map("responses_total_by_status", str(status))
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _send_html(self, status: int, html: str):
        data = html.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _send_csv(self, status: int, filename: str, content: str):
        data = content.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/csv; charset=utf-8")
        self.send_header("Content-Disposition", f'attachment; filename=\"{filename}\"')
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _ok(self, payload: dict):
        self._send(200, payload)

    def _not_found(self):
        self._send(404, {"error": "not_found"})

    def _bad_request(self, message: str):
        self._send(400, {"error": "bad_request", "message": message})

    def _unauthorized(self, message: str):
        self._metric_inc("auth_unauthorized_total")
        self._send(401, {"error": "unauthorized", "message": message})

    def _forbidden(self, message: str):
        self._metric_inc("auth_forbidden_total")
        self._send(403, {"error": "forbidden", "message": message})

    def _too_many(self, message: str):
        self._metric_inc("rate_limited_total")
        self._send(429, {"error": "rate_limited", "message": message})

    def _guardrail_block(self, message: str):
        self._metric_inc("guardrail_block_total")
        self._forbidden(message)

    def _json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        if not raw:
            return {}
        return json.loads(raw.decode("utf-8"))

    def log_message(self, fmt: str, *args):
        # Keep console cleaner for tool usage.
        return

    def _auth_config(self) -> tuple[bool, str, str]:
        required = os.getenv("CONTROL_PLANE_REQUIRE_AUTH", "true").strip().lower() in {"1", "true", "yes", "on"}
        admin_key = os.getenv("CONTROL_PLANE_ADMIN_KEY", "").strip() or os.getenv("CONTROL_PLANE_API_KEY", "").strip()
        operator_key = os.getenv("CONTROL_PLANE_OPERATOR_KEY", "").strip()
        return required, admin_key, operator_key

    def _request_api_key(self) -> str:
        bearer = self.headers.get("Authorization", "")
        if bearer.lower().startswith("bearer "):
            return bearer.split(" ", 1)[1].strip()
        return self.headers.get("X-API-Key", "").strip()

    def _request_role(self) -> str:
        raw = self.headers.get("X-Operator-Role", "viewer").strip().lower()
        return raw if raw in ROLE_ORDER else "viewer"

    def _request_session_token(self) -> str:
        return self.headers.get("X-Session-Token", "").strip()

    def _session_ttl_hours(self) -> int:
        raw = os.getenv("CONTROL_PLANE_SESSION_TTL_HOURS", "12").strip()
        try:
            ttl = int(raw)
        except ValueError:
            ttl = 12
        return max(1, min(72, ttl))

    def _write_rate_limit(self) -> int:
        raw = os.getenv("CONTROL_PLANE_WRITE_RATE_LIMIT_PER_MIN", "120").strip()
        try:
            n = int(raw)
        except ValueError:
            n = 120
        return max(1, min(5000, n))

    def _guardrails_config(self) -> dict:
        kill_switch = os.getenv("CONTROL_PLANE_KILL_SWITCH", "false").strip().lower() in {"1", "true", "yes", "on"}
        block_resume = os.getenv("CONTROL_PLANE_BLOCK_RESUME", "false").strip().lower() in {"1", "true", "yes", "on"}
        raw_accounts = os.getenv("CONTROL_PLANE_ALLOWED_ACCOUNT_IDS", "").strip()
        allowed_accounts: list[str] = []
        if raw_accounts:
            allowed_accounts = sorted(
                set(
                    [
                        meta.normalize_account_id(part.strip())
                        for part in raw_accounts.split(",")
                        if part.strip()
                    ]
                )
            )
        return {
            "kill_switch": kill_switch,
            "block_resume": block_resume,
            "allowed_account_ids": allowed_accounts,
        }

    def _role_from_key(self, provided_key: str, admin_key: str, operator_key: str) -> str:
        if admin_key and provided_key == admin_key:
            return "admin"
        if operator_key and provided_key == operator_key:
            return "operator"
        return "viewer"

    def _resolve_identity_from_api_key(self, provided_key: str) -> tuple[str, str, str | None]:
        required, admin_key, operator_key = self._auth_config()
        if not required:
            return (self._request_role(), "header", None)
        if provided_key:
            key_hash = hashlib.sha256(provided_key.encode("utf-8")).hexdigest()
            row = meta.db_get_api_key_by_hash(key_hash)
            if row and str(row["status"]).lower() == "active":
                key_id = str(row["key_id"] or "") or None
                role = str(row["role"] or "viewer").lower()
                if key_id:
                    meta.db_touch_api_key(key_id)
                return (role if role in ROLE_ORDER else "viewer", "db", key_id)
        return (self._role_from_key(provided_key, admin_key, operator_key), "env", None)

    def _effective_identity(self) -> tuple[str, str, str | None]:
        """Return (role, source, key_id)."""
        cached = getattr(self, "_identity_cache", None)
        if cached is not None:
            return cached
        required, admin_key, operator_key = self._auth_config()
        if not required:
            self._identity_cache = (self._request_role(), "header", None)
            return self._identity_cache
        provided_key = self._request_api_key()
        role, source, key_id = self._resolve_identity_from_api_key(provided_key)
        if role != "viewer":
            self._identity_cache = (role, source, key_id)
            return self._identity_cache

        session_token = self._request_session_token()
        if session_token:
            row = meta.db_get_session(session_token)
            if row and str(row["status"]).lower() == "active":
                try:
                    expires_at = datetime.fromisoformat(str(row["expires_at"]))
                except ValueError:
                    expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)
                if expires_at > datetime.now(timezone.utc):
                    session_role = str(row["role"] or "viewer").lower()
                    meta.db_touch_session(session_token)
                    self._identity_cache = (session_role if session_role in ROLE_ORDER else "viewer", "session", str(row["key_id"] or "") or None)
                    return self._identity_cache

        self._identity_cache = (self._role_from_key(provided_key, admin_key, operator_key), "env", None)
        return self._identity_cache

    def _has_role(self, current: str, minimum: str) -> bool:
        return ROLE_ORDER.get(current, 0) >= ROLE_ORDER.get(minimum, 99)

    def _allow_anon_local_chat(self, path: str) -> bool:
        if path != "/chat/terminal":
            return False
        enabled = os.getenv("CONTROL_PLANE_ALLOW_ANON_CHAT", "false").strip().lower() in {"1", "true", "yes", "on"}
        if not enabled:
            return False
        host = self.client_address[0] if self.client_address else ""
        return host in {"127.0.0.1", "::1", "localhost"}

    def _allow_anon_local_operator(self, path: str) -> bool:
        enabled = os.getenv("CONTROL_PLANE_ALLOW_ANON_LOCAL_OPERATOR", "false").strip().lower() in {"1", "true", "yes", "on"}
        if not enabled:
            return False
        host = self.client_address[0] if self.client_address else ""
        if host not in {"127.0.0.1", "::1", "localhost"}:
            return False
        # Keep key management endpoints protected even in local anon operator mode.
        if path.startswith("/auth/keys"):
            return False
        return True

    def _authorize_write(self, path: str, minimum_role: str) -> bool:
        if self._allow_anon_local_chat(path) or self._allow_anon_local_operator(path):
            return True
        required, _admin_key, _operator_key = self._auth_config()
        role, _source, _key_id = self._effective_identity()

        if required:
            if role == "viewer":
                self._unauthorized("valid API key required for write operations")
                return False

        if not self._has_role(role, minimum_role):
            self._forbidden(f"role '{minimum_role}' required for {path}; received '{role}'")
            return False
        return True

    def _key_scope_accounts(self, key_id: str) -> tuple[list[str], bool]:
        row = meta.db_get_api_key(key_id)
        if not row:
            return ([], True)
        raw = str(row["metadata_json"] or "{}")
        try:
            metadata = json.loads(raw) if raw else {}
        except json.JSONDecodeError:
            metadata = {}
        raw_accounts = metadata.get("account_ids") if isinstance(metadata.get("account_ids"), list) else []
        accounts = [meta.normalize_account_id(str(a)) for a in raw_accounts if str(a).strip()]
        accounts = sorted(set([a for a in accounts if a]))
        allow_global = bool(metadata.get("allow_global", len(accounts) == 0))
        return (accounts, allow_global)

    def _ensure_scope_for_account(self, account_id: str | None, action: str) -> bool:
        role, source, key_id = self._effective_identity()
        if source not in {"db", "session"} or not key_id:
            return True
        if role not in {"operator", "admin"}:
            self._forbidden("invalid role")
            return False
        scoped_accounts, allow_global = self._key_scope_accounts(key_id)
        if not scoped_accounts:
            return True
        if account_id:
            normalized = meta.normalize_account_id(account_id)
            if normalized in scoped_accounts:
                return True
            self._forbidden(f"key scope does not allow account {normalized} for {action}")
            return False
        if allow_global:
            return True
        self._forbidden(f"account_id is required by key scope for {action}")
        return False

    def _enforce_guardrails(self, path: str, account_id: str | None = None, intent: str | None = None) -> bool:
        cfg = self._guardrails_config()
        if cfg["kill_switch"] and (path == "/campaigns/resume" or intent == "resume_campaign"):
            self._guardrail_block("kill switch active: campaign resume is disabled")
            return False
        if cfg["block_resume"] and (path == "/campaigns/resume" or intent == "resume_campaign"):
            self._guardrail_block("resume actions are disabled by policy")
            return False
        allowed = cfg["allowed_account_ids"]
        if allowed and account_id:
            normalized = meta.normalize_account_id(account_id)
            if normalized not in allowed:
                self._guardrail_block(f"account {normalized} is not allowed by CONTROL_PLANE_ALLOWED_ACCOUNT_IDS")
                return False
        return True

    def _enforce_write_rate_limit(self, path: str) -> bool:
        limit = self._write_rate_limit()
        role, source, key_id = self._effective_identity()
        actor = key_id or f"{source}:{role}:{self.client_address[0]}"
        now_min = int(datetime.now(timezone.utc).timestamp() // 60)
        bucket_key = f"{actor}|{path}"
        with RATE_LIMIT_LOCK:
            prev = RATE_LIMIT_STATE.get(bucket_key)
            if not prev or prev[0] != now_min:
                RATE_LIMIT_STATE[bucket_key] = (now_min, 1)
                return True
            count = prev[1] + 1
            RATE_LIMIT_STATE[bucket_key] = (now_min, count)
            if count > limit:
                self._too_many(f"write rate limit exceeded for {path} ({limit}/min)")
                return False
        return True

    def _alerts_threshold(self, key: str, default: int) -> int:
        raw = os.getenv(key, str(default)).strip()
        try:
            n = int(raw)
        except ValueError:
            n = default
        return max(1, n)

    def _parse_limit_offset(
        self,
        params: dict[str, list[str]],
        default_limit: int,
        max_limit: int,
        default_offset: int = 0,
    ) -> tuple[int, int] | None:
        limit_raw = (params.get("limit") or [str(default_limit)])[0]
        offset_raw = (params.get("offset") or [str(default_offset)])[0]
        try:
            limit = max(1, min(max_limit, int(limit_raw)))
            offset = max(0, int(offset_raw))
        except ValueError:
            return None
        return (limit, offset)

    def _db_accounts_page(self, limit: int, offset: int) -> tuple[list[dict], int]:
        conn = meta.db_connect()
        meta.db_init(conn)
        total = int(conn.execute("SELECT COUNT(*) FROM ad_accounts").fetchone()[0])
        rows = conn.execute(
            """
            SELECT id, account_id, name, account_status, currency, timezone_name, business_id, business_name, updated_at
            FROM ad_accounts
            ORDER BY name COLLATE NOCASE, id
            LIMIT ? OFFSET ?
            """,
            (limit, offset),
        ).fetchall()
        conn.close()
        return (rows_to_dicts(rows), total)

    def _db_campaigns_page(self, account_id: str | None, limit: int, offset: int) -> tuple[list[dict], int]:
        conn = meta.db_connect()
        meta.db_init(conn)
        args: list[object] = []
        where = ""
        if account_id:
            where = "WHERE ad_account_id = ?"
            args.append(meta.normalize_account_id(account_id))
        total = int(conn.execute(f"SELECT COUNT(*) FROM campaigns {where}", tuple(args)).fetchone()[0])
        rows = conn.execute(
            f"""
            SELECT id, ad_account_id, name, objective, status, effective_status, created_time, updated_at
            FROM campaigns
            {where}
            ORDER BY COALESCE(created_time, updated_at, '') DESC, id DESC
            LIMIT ? OFFSET ?
            """,
            tuple(args + [limit, offset]),
        ).fetchall()
        conn.close()
        return (rows_to_dicts(rows), total)

    def _fetch_adsets_api(self, account_id: str, limit: int = 500) -> list[dict]:
        aid = meta.normalize_account_id(account_id)
        if not aid:
            return []
        rows = meta.api_get_all(
            f"{aid}/adsets",
            params={
                "fields": "id,campaign_id,name,status,effective_status,daily_budget,optimization_goal,billing_event,updated_time",
                "limit": 200,
            },
            max_pages=20,
        )
        if limit > 0:
            return rows[:limit]
        return rows

    def _fetch_ads_api(self, account_id: str, limit: int = 500) -> list[dict]:
        aid = meta.normalize_account_id(account_id)
        if not aid:
            return []
        rows = meta.api_get_all(
            f"{aid}/ads",
            params={
                "fields": "id,campaign_id,adset_id,name,status,effective_status,updated_time",
                "limit": 200,
            },
            max_pages=20,
        )
        if limit > 0:
            return rows[:limit]
        return rows

    def _build_alerts_payload(self) -> dict:
        with METRICS_LOCK:
            snapshot = json.loads(json.dumps(METRICS))
        unauth = int(snapshot.get("auth_unauthorized_total", 0))
        forbidden = int(snapshot.get("auth_forbidden_total", 0))
        rate_limited = int(snapshot.get("rate_limited_total", 0))
        guardrail_block = int(snapshot.get("guardrail_block_total", 0))

        t_auth = self._alerts_threshold("CONTROL_PLANE_ALERT_AUTH_FAILURE_THRESHOLD", 10)
        t_rate = self._alerts_threshold("CONTROL_PLANE_ALERT_RATE_LIMIT_THRESHOLD", 5)
        t_guard = self._alerts_threshold("CONTROL_PLANE_ALERT_GUARDRAIL_THRESHOLD", 3)

        alerts = []
        if unauth + forbidden >= t_auth:
            alerts.append(
                {
                    "code": "auth_pressure",
                    "severity": "warn",
                    "message": f"High auth failures detected ({unauth + forbidden}).",
                    "value": unauth + forbidden,
                    "threshold": t_auth,
                }
            )
        if rate_limited >= t_rate:
            alerts.append(
                {
                    "code": "rate_limit_pressure",
                    "severity": "warn",
                    "message": f"Rate limiting events detected ({rate_limited}).",
                    "value": rate_limited,
                    "threshold": t_rate,
                }
            )
        if guardrail_block >= t_guard:
            alerts.append(
                {
                    "code": "guardrail_block_pressure",
                    "severity": "info",
                    "message": f"Guardrail block events detected ({guardrail_block}).",
                    "value": guardrail_block,
                    "threshold": t_guard,
                }
            )

        conn = meta.db_connect()
        meta.db_init(conn)
        recent_failed = conn.execute(
            """
            SELECT id, action, entity_type, entity_id, ad_account_id, status, created_at
            FROM action_logs
            WHERE status != 'success'
            ORDER BY id DESC
            LIMIT 20
            """
        ).fetchall()
        conn.close()
        if recent_failed:
            alerts.append(
                {
                    "code": "recent_action_failures",
                    "severity": "warn",
                    "message": f"{len(recent_failed)} recent failed actions found.",
                    "value": len(recent_failed),
                    "threshold": 1,
                }
            )
        return {
            "ok": len(alerts) == 0,
            "alerts": alerts,
            "metrics": {
                "auth_unauthorized_total": unauth,
                "auth_forbidden_total": forbidden,
                "rate_limited_total": rate_limited,
                "guardrail_block_total": guardrail_block,
            },
            "recent_failures": rows_to_dicts(recent_failed),
        }

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        params = parse_qs(parsed.query)
        self._mark_request("GET", path)

        if path == "/favicon.ico":
            self.send_response(204)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        if path == "/health":
            summary = meta.db_summary()
            required, admin_key, operator_key = self._auth_config()
            self._ok(
                {
                    "ok": True,
                    "db_path": str(meta.DB_PATH),
                    "summary": summary,
                    "security": {
                        "require_auth": required,
                        "admin_key_configured": bool(admin_key),
                        "operator_key_configured": bool(operator_key),
                        "api_key_configured": bool(admin_key or operator_key),
                        "key_role_mode": "api-key-derived" if required else "header-derived",
                        "db_key_registry_enabled": True,
                        "roles": list(ROLE_ORDER.keys()),
                    },
                }
            )
            return

        if path in {"/", "/app"}:
            if UI_FILE.exists():
                self._send_html(200, UI_FILE.read_text(encoding="utf-8"))
            else:
                self._send_html(404, "<h1>UI file not found</h1>")
            return

        if path == "/db/summary":
            self._ok({"summary": meta.db_summary()})
            return

        if path == "/policy":
            required, admin_key, operator_key = self._auth_config()
            self._ok(
                {
                    "require_auth": required,
                    "admin_key_configured": bool(admin_key),
                    "operator_key_configured": bool(operator_key),
                    "api_key_configured": bool(admin_key or operator_key),
                    "key_role_mode": "api-key-derived" if required else "header-derived",
                    "db_key_registry_enabled": True,
                    "roles": list(ROLE_ORDER.keys()),
                    "write_policy": WRITE_ROLE_POLICY,
                }
            )
            return

        if path == "/guardrails":
            self._ok({"guardrails": self._guardrails_config()})
            return

        if path == "/metrics":
            with METRICS_LOCK:
                snapshot = json.loads(json.dumps(METRICS))
            lines = []
            lines.append("# TYPE control_plane_requests_total counter")
            lines.append(f"control_plane_requests_total {int(snapshot.get('requests_total', 0))}")
            lines.append("# TYPE control_plane_auth_unauthorized_total counter")
            lines.append(f"control_plane_auth_unauthorized_total {int(snapshot.get('auth_unauthorized_total', 0))}")
            lines.append("# TYPE control_plane_auth_forbidden_total counter")
            lines.append(f"control_plane_auth_forbidden_total {int(snapshot.get('auth_forbidden_total', 0))}")
            lines.append("# TYPE control_plane_rate_limited_total counter")
            lines.append(f"control_plane_rate_limited_total {int(snapshot.get('rate_limited_total', 0))}")
            lines.append("# TYPE control_plane_guardrail_block_total counter")
            lines.append(f"control_plane_guardrail_block_total {int(snapshot.get('guardrail_block_total', 0))}")
            lines.append("# TYPE control_plane_responses_total counter")
            for status, count in sorted((snapshot.get("responses_total_by_status") or {}).items()):
                lines.append(f'control_plane_responses_total{{status="{status}"}} {int(count)}')
            lines.append("# TYPE control_plane_requests_by_route_total counter")
            for route, count in sorted((snapshot.get("requests_total_by_route") or {}).items()):
                safe_route = route.replace('"', '\\"')
                lines.append(f'control_plane_requests_by_route_total{{route="{safe_route}"}} {int(count)}')
            text = "\n".join(lines) + "\n"
            data = text.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; version=0.0.4; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return

        if path == "/alerts/health":
            self._ok(self._build_alerts_payload())
            return

        if path == "/auth/keys":
            role, _source, _key_id = self._effective_identity()
            if not self._has_role(role, "admin"):
                return self._forbidden("role 'admin' required for /auth/keys")
            include_revoked = bool_param(params, "include_revoked", False)
            rows = meta.db_list_api_keys(include_revoked=include_revoked, limit=1000)
            self._ok({"data": rows_to_dicts(rows)})
            return

        if path == "/auth/session/me":
            role, source, key_id = self._effective_identity()
            self._ok({"role": role, "source": source, "key_id": key_id})
            return

        if path == "/entities/businesses":
            self._ok({"data": rows_to_dicts(meta.db_list_businesses())})
            return

        if path == "/entities/ad-accounts":
            parsed_page = self._parse_limit_offset(params, default_limit=50, max_limit=2000)
            if not parsed_page:
                return self._bad_request("limit/offset must be integers")
            limit, offset = parsed_page
            rows, total = self._db_accounts_page(limit=limit, offset=offset)
            self._ok(
                {
                    "data": rows,
                    "pagination": {
                        "limit": limit,
                        "offset": offset,
                        "returned": len(rows),
                        "total": total,
                        "has_next": (offset + len(rows)) < total,
                    },
                }
            )
            return

        if path == "/entities/pages":
            self._ok({"data": rows_to_dicts(meta.db_list_pages())})
            return

        if path == "/entities/pixels":
            account_id = (params.get("account_id") or [None])[0]
            self._ok({"data": rows_to_dicts(meta.db_list_pixels(account_id))})
            return

        if path == "/entities/creatives":
            account_id = (params.get("account_id") or [None])[0]
            self._ok({"data": rows_to_dicts(meta.db_list_creatives(account_id=account_id, limit=500))})
            return

        if path == "/creatives/lineage":
            account_id = (params.get("account_id") or [None])[0]
            creative_id = (params.get("creative_id") or [None])[0]
            rows = meta.db_creative_campaign_links(creative_id=creative_id, account_id=account_id, limit=500)
            self._ok({"data": rows_to_dicts(rows)})
            return

        if path == "/campaigns":
            account_id = (params.get("account_id") or [None])[0]
            source = (params.get("source") or ["db"])[0].strip().lower()
            if source not in {"db", "api"}:
                return self._bad_request("source must be db or api")
            parsed_page = self._parse_limit_offset(params, default_limit=50, max_limit=2000)
            if not parsed_page:
                return self._bad_request("limit/offset must be integers")
            limit, offset = parsed_page
            if source == "db":
                rows, total = self._db_campaigns_page(account_id=account_id, limit=limit, offset=offset)
                self._ok(
                    {
                        "data": rows,
                        "pagination": {
                            "limit": limit,
                            "offset": offset,
                            "returned": len(rows),
                            "total": total,
                            "has_next": (offset + len(rows)) < total,
                        },
                    }
                )
            else:
                previous = meta.ACCOUNT_ID
                try:
                    if account_id:
                        meta.set_active_account(account_id)
                    all_rows = meta.fetch_campaigns_api(meta.ACCOUNT_ID, limit=1000)
                    total = len(all_rows)
                    page_rows = all_rows[offset:offset + limit]
                    self._ok(
                        {
                            "data": page_rows,
                            "pagination": {
                                "limit": limit,
                                "offset": offset,
                                "returned": len(page_rows),
                                "total": total,
                                "has_next": (offset + len(page_rows)) < total,
                            },
                        }
                    )
                finally:
                    meta.ACCOUNT_ID = previous
            return

        if path == "/adsets":
            account_id = (params.get("account_id") or [None])[0]
            campaign_id = str((params.get("campaign_id") or [""])[0]).strip() or None
            if not account_id:
                return self._bad_request("account_id is required")
            parsed_page = self._parse_limit_offset(params, default_limit=50, max_limit=2000)
            if not parsed_page:
                return self._bad_request("limit/offset must be integers")
            limit, offset = parsed_page
            rows = self._fetch_adsets_api(account_id, limit=5000)
            if campaign_id:
                rows = [r for r in rows if str(r.get("campaign_id", "")).strip() == campaign_id]
            total = len(rows)
            page_rows = rows[offset:offset + limit]
            self._ok(
                {
                    "data": page_rows,
                    "account_id": meta.normalize_account_id(account_id),
                    "pagination": {
                        "limit": limit,
                        "offset": offset,
                        "returned": len(page_rows),
                        "total": total,
                        "has_next": (offset + len(page_rows)) < total,
                    },
                }
            )
            return

        if path == "/ads":
            account_id = (params.get("account_id") or [None])[0]
            campaign_id = str((params.get("campaign_id") or [""])[0]).strip() or None
            adset_id = str((params.get("adset_id") or [""])[0]).strip() or None
            if not account_id:
                return self._bad_request("account_id is required")
            parsed_page = self._parse_limit_offset(params, default_limit=50, max_limit=3000)
            if not parsed_page:
                return self._bad_request("limit/offset must be integers")
            limit, offset = parsed_page
            rows = self._fetch_ads_api(account_id, limit=6000)
            if campaign_id:
                rows = [r for r in rows if str(r.get("campaign_id", "")).strip() == campaign_id]
            if adset_id:
                rows = [r for r in rows if str(r.get("adset_id", "")).strip() == adset_id]
            total = len(rows)
            page_rows = rows[offset:offset + limit]
            self._ok(
                {
                    "data": page_rows,
                    "account_id": meta.normalize_account_id(account_id),
                    "pagination": {
                        "limit": limit,
                        "offset": offset,
                        "returned": len(page_rows),
                        "total": total,
                        "has_next": (offset + len(page_rows)) < total,
                    },
                }
            )
            return

        if path == "/accounts/workspace":
            account_id = (params.get("account_id") or [None])[0]
            if not account_id:
                return self._bad_request("account_id is required")
            account_id = meta.normalize_account_id(account_id)
            def parse_pair(prefix: str, d_limit: int, m_limit: int) -> tuple[int, int] | None:
                local_params = {
                    "limit": params.get(f"{prefix}_limit") or [str(d_limit)],
                    "offset": params.get(f"{prefix}_offset") or ["0"],
                }
                return self._parse_limit_offset(local_params, default_limit=d_limit, max_limit=m_limit)

            campaigns_page = parse_pair("campaigns", 50, 2000)
            adsets_page = parse_pair("adsets", 50, 3000)
            ads_page = parse_pair("ads", 50, 3000)
            if not campaigns_page or not adsets_page or not ads_page:
                return self._bad_request("invalid pagination params")
            campaigns_limit, campaigns_offset = campaigns_page
            adsets_limit, adsets_offset = adsets_page
            ads_limit, ads_offset = ads_page

            accounts = rows_to_dicts(meta.db_list_accounts())
            account_row = next((a for a in accounts if str(a.get("id")) == account_id), None)
            campaigns, campaigns_total = self._db_campaigns_page(
                account_id=account_id,
                limit=campaigns_limit,
                offset=campaigns_offset,
            )
            adsets_all = self._fetch_adsets_api(account_id, limit=5000)
            ads_all = self._fetch_ads_api(account_id, limit=6000)
            adsets = adsets_all[adsets_offset:adsets_offset + adsets_limit]
            ads = ads_all[ads_offset:ads_offset + ads_limit]
            self._ok(
                {
                    "account_id": account_id,
                    "account": account_row,
                    "counts": {
                        "campaigns": campaigns_total,
                        "adsets": len(adsets_all),
                        "ads": len(ads_all),
                    },
                    "campaigns": campaigns,
                    "adsets": adsets,
                    "ads": ads,
                    "pagination": {
                        "campaigns": {
                            "limit": campaigns_limit,
                            "offset": campaigns_offset,
                            "returned": len(campaigns),
                            "total": campaigns_total,
                            "has_next": (campaigns_offset + len(campaigns)) < campaigns_total,
                        },
                        "adsets": {
                            "limit": adsets_limit,
                            "offset": adsets_offset,
                            "returned": len(adsets),
                            "total": len(adsets_all),
                            "has_next": (adsets_offset + len(adsets)) < len(adsets_all),
                        },
                        "ads": {
                            "limit": ads_limit,
                            "offset": ads_offset,
                            "returned": len(ads),
                            "total": len(ads_all),
                            "has_next": (ads_offset + len(ads)) < len(ads_all),
                        },
                    },
                }
            )
            return

        if path == "/reports/summary":
            account_id = (params.get("account_id") or [None])[0]
            days_raw = (params.get("days") or ["7"])[0]
            try:
                days = max(1, min(90, int(days_raw)))
            except ValueError:
                return self._bad_request("days must be an integer")
            if not account_id:
                return self._bad_request("account_id is required")
            previous = analytics.ACCOUNT_ID
            try:
                analytics.ACCOUNT_ID = meta.normalize_account_id(account_id)
                data = analytics.get_account_insights(days) or {}
            finally:
                analytics.ACCOUNT_ID = previous
            self._ok({"data": data, "days": days})
            return

        if path == "/reports/campaigns":
            account_id = (params.get("account_id") or [None])[0]
            days_raw = (params.get("days") or ["7"])[0]
            try:
                days = max(1, min(90, int(days_raw)))
            except ValueError:
                return self._bad_request("days must be an integer")
            if not account_id:
                return self._bad_request("account_id is required")
            previous = analytics.ACCOUNT_ID
            try:
                analytics.ACCOUNT_ID = meta.normalize_account_id(account_id)
                data = analytics.get_campaigns_insights(days)
            finally:
                analytics.ACCOUNT_ID = previous
            self._ok({"data": data, "days": days})
            return

        if path == "/reports/campaigns/export":
            account_id = (params.get("account_id") or [None])[0]
            days_raw = (params.get("days") or ["7"])[0]
            try:
                days = max(1, min(90, int(days_raw)))
            except ValueError:
                return self._bad_request("days must be an integer")
            if not account_id:
                return self._bad_request("account_id is required")
            previous = analytics.ACCOUNT_ID
            try:
                analytics.ACCOUNT_ID = meta.normalize_account_id(account_id)
                rows = analytics.get_campaigns_insights(days)
            finally:
                analytics.ACCOUNT_ID = previous

            out = io.StringIO()
            writer = csv.writer(out)
            writer.writerow(["campaign_id", "campaign_name", "spend", "impressions", "clicks", "ctr", "cpc", "cpm"])
            for r in rows:
                writer.writerow([
                    r.get("campaign_id", ""),
                    r.get("campaign_name", ""),
                    r.get("spend", ""),
                    r.get("impressions", ""),
                    r.get("clicks", ""),
                    r.get("ctr", ""),
                    r.get("cpc", ""),
                    r.get("cpm", ""),
                ])
            self._send_csv(200, f"meta-campaigns-{days}d.csv", out.getvalue())
            return

        if path == "/logs/actions":
            limit_raw = (params.get("limit") or ["100"])[0]
            try:
                limit = max(1, min(1000, int(limit_raw)))
            except ValueError:
                return self._bad_request("limit must be an integer")
            conn = meta.db_connect()
            meta.db_init(conn)
            rows = conn.execute(
                """
                SELECT id, action, entity_type, entity_id, ad_account_id, actor, status, detail, created_at
                FROM action_logs
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
            conn.close()
            self._ok({"data": rows_to_dicts(rows)})
            return

        if path == "/logs/actions/export":
            limit_raw = (params.get("limit") or ["500"])[0]
            try:
                limit = max(1, min(5000, int(limit_raw)))
            except ValueError:
                return self._bad_request("limit must be an integer")
            conn = meta.db_connect()
            meta.db_init(conn)
            rows = conn.execute(
                """
                SELECT id, action, entity_type, entity_id, ad_account_id, actor, status, detail, created_at
                FROM action_logs
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
            conn.close()
            out = io.StringIO()
            writer = csv.writer(out)
            writer.writerow(["id", "action", "entity_type", "entity_id", "ad_account_id", "actor", "status", "detail", "created_at"])
            for r in rows:
                writer.writerow(
                    [
                        r["id"],
                        r["action"],
                        r["entity_type"],
                        r["entity_id"],
                        r["ad_account_id"],
                        r["actor"],
                        r["status"],
                        r["detail"],
                        r["created_at"],
                    ]
                )
            self._send_csv(200, f"meta-action-logs-{limit}.csv", out.getvalue())
            return

        self._not_found()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        params = parse_qs(parsed.query)
        self._mark_request("POST", path)
        min_role = WRITE_ROLE_POLICY.get(path)
        if min_role and not self._authorize_write(path, min_role):
            return
        if min_role and not self._enforce_write_rate_limit(path):
            return

        if path == "/sync":
            if not self._enforce_guardrails(path, account_id=None):
                return
            if not self._ensure_scope_for_account(None, path):
                return
            pixel_account_limit = None
            limit_raw = (params.get("pixel_account_limit") or [None])[0]
            if limit_raw:
                try:
                    pixel_account_limit = int(limit_raw)
                except ValueError:
                    return self._bad_request("pixel_account_limit must be an integer")

            try:
                summary = meta.sync_entities_to_db(
                    pixel_account_limit=pixel_account_limit,
                    include_pages=not bool_param(params, "skip_pages", False),
                    include_pixels=not bool_param(params, "skip_pixels", False),
                )
            except Exception as exc:  # defensive error boundary for server mode
                return self._send(500, {"error": "sync_failed", "message": str(exc)})

            self._ok({"synced": summary})
            return

        if path == "/accounts/seed":
            account_id = (params.get("account_id") or [None])[0]
            account_limit_raw = (params.get("account_limit") or [None])[0]
            pixel_account_limit_raw = (params.get("pixel_account_limit") or [None])[0]
            if not account_id:
                try:
                    body = self._json_body()
                except Exception:
                    body = {}
                account_id = str(body.get("account_id", "")).strip() or None
                if not account_limit_raw:
                    account_limit_raw = str(body.get("account_limit", "")).strip() or None
                if not pixel_account_limit_raw:
                    pixel_account_limit_raw = str(body.get("pixel_account_limit", "")).strip() or None

            normalized_account = meta.normalize_account_id(account_id) if account_id else None
            if not self._enforce_guardrails(path, account_id=normalized_account):
                return
            if not self._ensure_scope_for_account(normalized_account, path):
                return

            account_limit = None
            if account_limit_raw:
                try:
                    account_limit = int(account_limit_raw)
                except ValueError:
                    return self._bad_request("account_limit must be an integer")
            pixel_account_limit = None
            if pixel_account_limit_raw:
                try:
                    pixel_account_limit = int(pixel_account_limit_raw)
                except ValueError:
                    return self._bad_request("pixel_account_limit must be an integer")

            skip_pages = bool_param(params, "skip_pages", False)
            skip_pixels = bool_param(params, "skip_pixels", False)
            entities = meta.sync_entities_to_db(
                pixel_account_limit=pixel_account_limit,
                include_pages=not skip_pages,
                include_pixels=not skip_pixels,
            )
            campaigns = meta.sync_campaigns_to_db(account_limit=account_limit, account_id=normalized_account)
            creatives = meta.sync_creatives_to_db(account_limit=account_limit, account_id=normalized_account)
            accounts = rows_to_dicts(meta.db_list_accounts())
            self._ok(
                {
                    "ok": True,
                    "account_id": normalized_account,
                    "seeded": {
                        "entities": entities,
                        "campaigns": campaigns,
                        "creatives": creatives,
                    },
                    "accounts": accounts,
                    "accounts_count": len(accounts),
                }
            )
            return

        if path == "/campaigns/sync":
            limit_raw = (params.get("account_limit") or [None])[0]
            account_id = (params.get("account_id") or [None])[0]
            if not self._enforce_guardrails(path, account_id=account_id):
                return
            if not self._ensure_scope_for_account(account_id, path):
                return
            account_limit = None
            if limit_raw:
                try:
                    account_limit = int(limit_raw)
                except ValueError:
                    return self._bad_request("account_limit must be an integer")
            summary = meta.sync_campaigns_to_db(account_limit=account_limit, account_id=account_id)
            self._ok({"synced": summary})
            return

        if path == "/creatives/sync":
            limit_raw = (params.get("account_limit") or [None])[0]
            account_id = (params.get("account_id") or [None])[0]
            if not self._enforce_guardrails(path, account_id=account_id):
                return
            if not self._ensure_scope_for_account(account_id, path):
                return
            account_limit = None
            if limit_raw:
                try:
                    account_limit = int(limit_raw)
                except ValueError:
                    return self._bad_request("account_limit must be an integer")
            summary = meta.sync_creatives_to_db(account_limit=account_limit, account_id=account_id)
            self._ok({"synced": summary})
            return

        if path == "/reports/generate":
            account_id = (params.get("account_id") or [None])[0]
            days_raw = (params.get("days") or [None])[0]
            output_dir = (params.get("output_dir") or [None])[0]
            if not account_id or not days_raw:
                try:
                    body = self._json_body()
                except Exception:
                    body = {}
                account_id = account_id or str(body.get("account_id", "")).strip() or None
                days_raw = days_raw or str(body.get("days", "")).strip() or None
                output_dir = output_dir or str(body.get("output_dir", "")).strip() or None

            if not account_id:
                return self._bad_request("account_id is required")
            if not self._enforce_guardrails(path, account_id=account_id):
                return
            if not self._ensure_scope_for_account(account_id, path):
                return
            if not days_raw:
                days_raw = "7"
            try:
                days = max(1, min(90, int(days_raw)))
            except ValueError:
                return self._bad_request("days must be an integer")

            target_dir = Path(output_dir) if output_dir else Path("Analytics/meta-ads/reports")
            try:
                report_path = reports.generate_report(
                    account_id=meta.normalize_account_id(account_id),
                    days=days,
                    outdir=target_dir,
                )
            except Exception as exc:
                return self._send(500, {"error": "report_generation_failed", "message": str(exc)})

            self._ok(
                {
                    "ok": True,
                    "account_id": meta.normalize_account_id(account_id),
                    "days": days,
                    "report_path": str(report_path),
                }
            )
            return

        if path == "/reports/generate-scheduled":
            account_id = (params.get("account_id") or [None])[0]
            output_dir = (params.get("output_dir") or [None])[0]
            if not account_id:
                try:
                    body = self._json_body()
                except Exception:
                    body = {}
                account_id = str(body.get("account_id", "")).strip() or None
                if not output_dir:
                    output_dir = str(body.get("output_dir", "")).strip() or None

            if not account_id:
                return self._bad_request("account_id is required")
            if not self._enforce_guardrails(path, account_id=account_id):
                return
            if not self._ensure_scope_for_account(account_id, path):
                return
            target_dir = Path(output_dir) if output_dir else Path("Analytics/meta-ads/reports")
            try:
                paths = reports.generate_scheduled_reports(
                    account_id=meta.normalize_account_id(account_id),
                    outdir=target_dir,
                )
            except Exception as exc:
                return self._send(500, {"error": "scheduled_report_generation_failed", "message": str(exc)})
            self._ok(
                {
                    "ok": True,
                    "account_id": meta.normalize_account_id(account_id),
                    "reports": paths,
                }
            )
            return

        if path == "/auth/keys/create":
            try:
                body = self._json_body()
            except Exception:
                return self._bad_request("invalid JSON body")
            role = str(body.get("role", "operator")).strip().lower()
            label = str(body.get("label", "")).strip()
            if role not in {"operator", "admin"}:
                return self._bad_request("role must be operator or admin")
            raw_accounts = body.get("account_ids")
            account_ids: list[str] = []
            if isinstance(raw_accounts, list):
                account_ids = [
                    meta.normalize_account_id(str(a).strip())
                    for a in raw_accounts
                    if str(a).strip()
                ]
                account_ids = sorted(set([a for a in account_ids if a]))
            allow_global = bool(body.get("allow_global", len(account_ids) == 0))

            raw_key = f"bfos_{role}_{secrets.token_urlsafe(32)}"
            key_hash = hashlib.sha256(raw_key.encode("utf-8")).hexdigest()
            key_id = f"ak_{key_hash[:16]}"
            actor_role, source, actor_key_id = self._effective_identity()
            actor = actor_key_id or f"{actor_role}:{source}"
            ok = meta.db_create_api_key(
                key_id=key_id,
                key_hash=key_hash,
                role=role,
                label=label,
                created_by=actor,
                metadata_json=json.dumps(
                    {
                        "source": "control_plane",
                        "account_ids": account_ids,
                        "allow_global": allow_global,
                    }
                ),
            )
            if not ok:
                return self._send(500, {"error": "key_create_failed"})
            self._ok(
                {
                    "ok": True,
                    "key_id": key_id,
                    "role": role,
                    "label": label,
                    "account_ids": account_ids,
                    "allow_global": allow_global,
                    "api_key": raw_key,
                }
            )
            return

        if path == "/auth/keys/revoke":
            try:
                body = self._json_body()
            except Exception:
                return self._bad_request("invalid JSON body")
            key_id = str(body.get("key_id", "")).strip()
            if not key_id:
                return self._bad_request("key_id is required")
            actor_role, source, actor_key_id = self._effective_identity()
            actor = actor_key_id or f"{actor_role}:{source}"
            ok = meta.db_revoke_api_key(key_id=key_id, revoked_by=actor)
            if not ok:
                return self._send(404, {"ok": False, "key_id": key_id, "status": "not_found_or_revoked"})
            self._ok({"ok": True, "key_id": key_id, "status": "revoked"})
            return

        if path == "/auth/session/create":
            try:
                body = self._json_body()
            except Exception:
                body = {}
            api_key = str(body.get("api_key", "")).strip() or self._request_api_key()
            if not api_key:
                return self._bad_request("api_key is required")
            role, source, key_id = self._resolve_identity_from_api_key(api_key)
            if role == "viewer":
                return self._unauthorized("invalid api_key")
            ttl_hours = body.get("ttl_hours", self._session_ttl_hours())
            try:
                ttl = max(1, min(72, int(ttl_hours)))
            except (TypeError, ValueError):
                ttl = self._session_ttl_hours()
            session_id = f"sess_{secrets.token_urlsafe(32)}"
            expires_at = datetime.now(timezone.utc) + timedelta(hours=ttl)
            ok = meta.db_create_session(
                session_id=session_id,
                source=source,
                role=role,
                key_id=key_id,
                expires_at=expires_at.isoformat(),
                metadata_json=json.dumps({"issued_via": "api", "ttl_hours": ttl}),
            )
            if not ok:
                return self._send(500, {"error": "session_create_failed"})
            conn = meta.db_connect()
            meta.db_init(conn)
            meta.db_log_action(
                conn=conn,
                action="session_create",
                entity_type="session",
                entity_id=session_id,
                ad_account_id=None,
                status="success",
                detail=json.dumps({"role": role, "source": source, "key_id": key_id}),
                actor=key_id or f"{role}:{source}",
            )
            conn.commit()
            conn.close()
            self._ok({"ok": True, "session_id": session_id, "role": role, "expires_at": expires_at.isoformat()})
            return

        if path == "/auth/session/revoke":
            try:
                body = self._json_body()
            except Exception:
                body = {}
            target_session_id = str(body.get("session_id", "")).strip() or self._request_session_token()
            if not target_session_id:
                return self._bad_request("session_id is required")
            role, source, key_id = self._effective_identity()
            actor = key_id or f"{role}:{source}"
            if source == "session" and not self._has_role(role, "admin"):
                if target_session_id != self._request_session_token():
                    return self._forbidden("operators can revoke only their current session")
            ok = meta.db_revoke_session(target_session_id)
            conn = meta.db_connect()
            meta.db_init(conn)
            meta.db_log_action(
                conn=conn,
                action="session_revoke",
                entity_type="session",
                entity_id=target_session_id,
                ad_account_id=None,
                status="success" if ok else "failure",
                detail=json.dumps({}),
                actor=actor,
            )
            conn.commit()
            conn.close()
            if not ok:
                return self._send(404, {"ok": False, "session_id": target_session_id, "status": "not_found_or_revoked"})
            self._ok({"ok": True, "session_id": target_session_id, "status": "revoked"})
            return

        if path == "/creatives/upload":
            content_type = self.headers.get("Content-Type", "")
            if "multipart/form-data" not in content_type:
                return self._bad_request("multipart/form-data required")
            boundary_token = "boundary="
            if boundary_token not in content_type:
                return self._bad_request("multipart boundary missing")
            boundary = content_type.split(boundary_token, 1)[1].encode("utf-8")
            raw = self.rfile.read(int(self.headers.get("Content-Length", "0") or "0"))
            if not raw:
                return self._bad_request("empty body")

            parts = raw.split(b"--" + boundary)
            files = []
            account_id = None
            for p in parts:
                if not p or p in {b"--\r\n", b"--"}:
                    continue
                if b"\r\n\r\n" not in p:
                    continue
                head, body = p.split(b"\r\n\r\n", 1)
                body = body.rstrip(b"\r\n")
                head_str = head.decode("utf-8", errors="ignore")
                if 'name="account_id"' in head_str:
                    account_id = body.decode("utf-8", errors="ignore").strip()
                    continue
                if "filename=" in head_str:
                    filename = "upload.bin"
                    marker = 'filename="'
                    if marker in head_str:
                        filename = head_str.split(marker, 1)[1].split('"', 1)[0] or filename
                    files.append((filename, body))

            if not account_id:
                return self._bad_request("account_id is required")
            if not self._enforce_guardrails(path, account_id=account_id):
                return
            if not self._ensure_scope_for_account(account_id, path):
                return
            if not files:
                return self._bad_request("no files found in upload")

            previous = meta.ACCOUNT_ID
            tmp_files = []
            try:
                meta.set_active_account(account_id)
                hashes = {}
                for filename, blob in files:
                    fd, tmp_path = tempfile.mkstemp(prefix="metaads-", suffix="-" + os.path.basename(filename))
                    os.close(fd)
                    with open(tmp_path, "wb") as fh:
                        fh.write(blob)
                    tmp_files.append(tmp_path)
                    image_hash = meta.upload_image(Path(tmp_path))
                    if image_hash:
                        hashes[filename] = image_hash
                self._ok({"uploaded": len(files), "hashes": hashes})
            finally:
                for p in tmp_files:
                    try:
                        os.remove(p)
                    except OSError:
                        pass
                meta.ACCOUNT_ID = previous
            return

        if path in {"/creatives/review", "/creatives/approve", "/creatives/reject"}:
            try:
                body = self._json_body()
            except Exception:
                return self._bad_request("invalid JSON body")
            creative_id = str(body.get("creative_id", "")).strip()
            account_id = str(body.get("account_id", "")).strip()
            confirm = bool(body.get("confirm", False))
            if not creative_id:
                return self._bad_request("creative_id is required")
            if not self._enforce_guardrails(path, account_id=account_id or None):
                return
            if not self._ensure_scope_for_account(account_id or None, path):
                return
            if path == "/creatives/approve":
                validation = meta.db_validate_creative(creative_id=creative_id, account_id=account_id or None)
                if not validation.get("ok", False):
                    return self._bad_request(
                        "creative failed validation: " + ", ".join(validation.get("errors", []))
                    )
            if path in {"/creatives/approve", "/creatives/reject"} and not confirm:
                return self._bad_request("confirm=true is required for creative approve/reject")
            status_map = {
                "/creatives/review": "review",
                "/creatives/approve": "approved",
                "/creatives/reject": "rejected",
            }
            ok = meta.db_update_creative_status(
                creative_id=creative_id,
                status=status_map[path],
                account_id=account_id or None,
            )
            if ok:
                self._ok({"ok": True, "creative_id": creative_id, "status": status_map[path]})
            else:
                self._send(404, {"ok": False, "creative_id": creative_id, "status": status_map[path]})
            return

        if path == "/creatives/link-campaign":
            try:
                body = self._json_body()
            except Exception:
                return self._bad_request("invalid JSON body")
            creative_id = str(body.get("creative_id", "")).strip()
            campaign_id = str(body.get("campaign_id", "")).strip()
            account_id = str(body.get("account_id", "")).strip()
            relation_type = str(body.get("relation_type", "attached")).strip() or "attached"
            if not creative_id:
                return self._bad_request("creative_id is required")
            if not campaign_id:
                return self._bad_request("campaign_id is required")
            if account_id and not self._enforce_guardrails(path, account_id=account_id):
                return
            if not self._ensure_scope_for_account(account_id or None, path):
                return
            role, source, key_id = self._effective_identity()
            actor = key_id or f"{role}:{source}"
            ok = meta.db_link_creative_campaign(
                creative_id=creative_id,
                campaign_id=campaign_id,
                account_id=account_id or None,
                relation_type=relation_type,
                actor=actor,
            )
            if not ok:
                return self._send(500, {"ok": False, "error": "creative_campaign_link_failed"})
            self._ok(
                {
                    "ok": True,
                    "creative_id": creative_id,
                    "campaign_id": campaign_id,
                    "relation_type": relation_type,
                }
            )
            return

        if path == "/creatives/validate":
            try:
                body = self._json_body()
            except Exception:
                body = {}
            creative_id = str(body.get("creative_id", "")).strip() or str((params.get("creative_id") or [""])[0]).strip()
            account_id = str(body.get("account_id", "")).strip() or str((params.get("account_id") or [""])[0]).strip()
            if not creative_id:
                return self._bad_request("creative_id is required")
            if account_id and not self._enforce_guardrails(path, account_id=account_id):
                return
            if not self._ensure_scope_for_account(account_id or None, path):
                return
            result = meta.db_validate_creative(creative_id=creative_id, account_id=account_id or None)
            self._ok({"creative_id": creative_id, "account_id": account_id or None, "validation": result})
            return

        if path in {"/campaigns/pause", "/campaigns/resume"}:
            try:
                body = self._json_body()
            except Exception:
                return self._bad_request("invalid JSON body")
            campaign_id = str(body.get("campaign_id", "")).strip()
            account_id = str(body.get("account_id", "")).strip()
            confirm = bool(body.get("confirm", False))
            if not campaign_id:
                return self._bad_request("campaign_id is required")
            if not account_id:
                return self._bad_request("account_id is required")
            if not self._enforce_guardrails(path, account_id=account_id):
                return
            if not self._ensure_scope_for_account(account_id, path):
                return
            if not confirm:
                return self._bad_request("confirm=true is required for campaign status actions")
            previous = meta.ACCOUNT_ID
            try:
                meta.set_active_account(account_id)
                target_status = "PAUSED" if path.endswith("/pause") else "ACTIVE"
                ok = meta.toggle_campaign_status(campaign_id, target_status)
            finally:
                meta.ACCOUNT_ID = previous
            if ok:
                self._ok({"ok": True, "campaign_id": campaign_id, "status": target_status})
            else:
                self._send(500, {"ok": False, "campaign_id": campaign_id, "status": target_status})
            return

        if path == "/operator/command":
            try:
                body = self._json_body()
            except Exception:
                return self._bad_request("invalid JSON body")
            command = str(body.get("command", "")).strip()
            account_id = str(body.get("account_id", "")).strip()
            if not command:
                return self._bad_request("command is required")
            cmd_preview = command.lower()
            intent = "resume_campaign" if cmd_preview.startswith("confirm resume campaign ") else None
            if not self._enforce_guardrails(path, account_id=account_id or None, intent=intent):
                return
            if not self._ensure_scope_for_account(account_id or None, path):
                return

            cmd = command.lower()
            if cmd in {"list accounts", "accounts"}:
                data = rows_to_dicts(meta.db_list_accounts())
                return self._ok({"intent": "list_accounts", "data": data})
            if cmd in {"list pages", "pages"}:
                data = rows_to_dicts(meta.db_list_pages())
                return self._ok({"intent": "list_pages", "data": data})
            if cmd in {"list campaigns", "campaigns"}:
                data = rows_to_dicts(meta.db_list_campaigns(account_id=account_id or None, limit=200))
                return self._ok({"intent": "list_campaigns", "data": data})
            if cmd in {"list adsets", "adsets"}:
                if not account_id:
                    return self._bad_request("account_id is required for adset listing")
                data = self._fetch_adsets_api(account_id, limit=1000)
                return self._ok({"intent": "list_adsets", "account_id": meta.normalize_account_id(account_id), "data": data})
            if cmd in {"list ads", "ads"}:
                if not account_id:
                    return self._bad_request("account_id is required for ads listing")
                data = self._fetch_ads_api(account_id, limit=1500)
                return self._ok({"intent": "list_ads", "account_id": meta.normalize_account_id(account_id), "data": data})
            if cmd in {"workspace", "load workspace"}:
                if not account_id:
                    return self._bad_request("account_id is required for workspace")
                normalized = meta.normalize_account_id(account_id)
                campaigns = rows_to_dicts(meta.db_list_campaigns(account_id=normalized, limit=500))
                adsets = self._fetch_adsets_api(normalized, limit=1000)
                ads = self._fetch_ads_api(normalized, limit=1500)
                return self._ok(
                    {
                        "intent": "workspace",
                        "account_id": normalized,
                        "counts": {
                            "campaigns": len(campaigns),
                            "adsets": len(adsets),
                            "ads": len(ads),
                        },
                        "campaigns": campaigns,
                        "adsets": adsets,
                        "ads": ads,
                    }
                )
            if cmd.startswith("sync campaigns"):
                summary = meta.sync_campaigns_to_db(account_limit=10, account_id=account_id or None)
                return self._ok({"intent": "sync_campaigns", "synced": summary})
            if cmd.startswith("sync entities"):
                summary = meta.sync_entities_to_db(pixel_account_limit=10, include_pages=True, include_pixels=True)
                return self._ok({"intent": "sync_entities", "synced": summary})
            if cmd.startswith("sync creatives"):
                summary = meta.sync_creatives_to_db(account_limit=10, account_id=account_id or None)
                return self._ok({"intent": "sync_creatives", "synced": summary})
            if cmd.startswith("pause campaign "):
                return self._bad_request("Use 'confirm pause campaign <id>' for safety")
            if cmd.startswith("resume campaign "):
                return self._bad_request("Use 'confirm resume campaign <id>' for safety")
            if cmd.startswith("confirm pause campaign "):
                if not self._has_role(self._effective_identity()[0], "admin"):
                    return self._forbidden("role 'admin' required for campaign pause")
                cid = command.lower().replace("confirm pause campaign ", "", 1).strip()
                if not cid or not account_id:
                    return self._bad_request("account_id and campaign id are required")
                prev = meta.ACCOUNT_ID
                try:
                    meta.set_active_account(account_id)
                    ok = meta.toggle_campaign_status(cid, "PAUSED")
                finally:
                    meta.ACCOUNT_ID = prev
                return self._ok({"intent": "pause_campaign", "ok": bool(ok), "campaign_id": cid})
            if cmd.startswith("confirm resume campaign "):
                if not self._has_role(self._effective_identity()[0], "admin"):
                    return self._forbidden("role 'admin' required for campaign resume")
                cid = command.lower().replace("confirm resume campaign ", "", 1).strip()
                if not cid or not account_id:
                    return self._bad_request("account_id and campaign id are required")
                prev = meta.ACCOUNT_ID
                try:
                    meta.set_active_account(account_id)
                    ok = meta.toggle_campaign_status(cid, "ACTIVE")
                finally:
                    meta.ACCOUNT_ID = prev
                return self._ok({"intent": "resume_campaign", "ok": bool(ok), "campaign_id": cid})
            if cmd.startswith("summary"):
                days = 7
                parts = cmd.split()
                if len(parts) >= 2 and parts[1].isdigit():
                    days = max(1, min(90, int(parts[1])))
                if not account_id:
                    return self._bad_request("account_id is required for summary")
                prev = analytics.ACCOUNT_ID
                try:
                    analytics.ACCOUNT_ID = meta.normalize_account_id(account_id)
                    data = analytics.get_account_insights(days) or {}
                finally:
                    analytics.ACCOUNT_ID = prev
                return self._ok({"intent": "summary", "days": days, "data": data})
            if cmd.startswith("generate report") or cmd.startswith("weekly report") or cmd.startswith("daily report"):
                if not account_id:
                    return self._bad_request("account_id is required for report generation")
                days = 7 if cmd.startswith("weekly report") else 1 if cmd.startswith("daily report") else 7
                parts = cmd.split()
                if cmd.startswith("generate report") and len(parts) >= 3 and parts[2].isdigit():
                    days = max(1, min(90, int(parts[2])))
                try:
                    report_path = reports.generate_report(
                        account_id=meta.normalize_account_id(account_id),
                        days=days,
                        outdir=Path("Analytics/meta-ads/reports"),
                    )
                except Exception as exc:
                    return self._send(500, {"error": "report_generation_failed", "message": str(exc)})
                return self._ok(
                    {
                        "intent": "generate_report",
                        "ok": True,
                        "account_id": meta.normalize_account_id(account_id),
                        "days": days,
                        "report_path": str(report_path),
                    }
                )
            if cmd.startswith("generate scheduled reports"):
                if not account_id:
                    return self._bad_request("account_id is required for report generation")
                try:
                    paths = reports.generate_scheduled_reports(
                        account_id=meta.normalize_account_id(account_id),
                        outdir=Path("Analytics/meta-ads/reports"),
                    )
                except Exception as exc:
                    return self._send(500, {"error": "scheduled_report_generation_failed", "message": str(exc)})
                return self._ok(
                    {
                        "intent": "generate_scheduled_reports",
                        "ok": True,
                        "account_id": meta.normalize_account_id(account_id),
                        "reports": paths,
                    }
                )
            if cmd.startswith("mark creative review "):
                cid = cmd.replace("mark creative review ", "", 1).strip()
                ok = meta.db_update_creative_status(cid, "review", account_id or None)
                return self._ok({"intent": "creative_review", "ok": bool(ok), "creative_id": cid})
            if cmd.startswith("validate creative "):
                cid = cmd.replace("validate creative ", "", 1).strip()
                data = meta.db_validate_creative(cid, account_id or None)
                return self._ok({"intent": "creative_validate", "creative_id": cid, "validation": data})
            if cmd.startswith("link creative "):
                # Format: link creative <creative_id> campaign <campaign_id>
                parts = cmd.split()
                if len(parts) >= 5 and parts[3] == "campaign":
                    cid = parts[2]
                    campaign_id = parts[4]
                    role, source, key_id = self._effective_identity()
                    actor = key_id or f"{role}:{source}"
                    ok = meta.db_link_creative_campaign(
                        creative_id=cid,
                        campaign_id=campaign_id,
                        account_id=account_id or None,
                        actor=actor,
                    )
                    return self._ok(
                        {
                            "intent": "creative_link_campaign",
                            "ok": bool(ok),
                            "creative_id": cid,
                            "campaign_id": campaign_id,
                        }
                    )
                return self._bad_request("use: link creative <creative_id> campaign <campaign_id>")
            if cmd.startswith("confirm approve creative "):
                if not self._has_role(self._effective_identity()[0], "admin"):
                    return self._forbidden("role 'admin' required for creative approval")
                cid = cmd.replace("confirm approve creative ", "", 1).strip()
                ok = meta.db_update_creative_status(cid, "approved", account_id or None)
                return self._ok({"intent": "creative_approve", "ok": bool(ok), "creative_id": cid})
            if cmd.startswith("confirm reject creative "):
                if not self._has_role(self._effective_identity()[0], "admin"):
                    return self._forbidden("role 'admin' required for creative rejection")
                cid = cmd.replace("confirm reject creative ", "", 1).strip()
                ok = meta.db_update_creative_status(cid, "rejected", account_id or None)
                return self._ok({"intent": "creative_reject", "ok": bool(ok), "creative_id": cid})

            return self._bad_request("unsupported command")

        if path == "/chat/terminal":
            try:
                body = self._json_body()
            except Exception:
                body = {}
            prompt = str(body.get("prompt", "")).strip()
            account_id = str(body.get("account_id", "")).strip()
            provider = str(body.get("provider", "")).strip().lower()
            model = str(body.get("model", "")).strip()
            if not prompt:
                return self._bad_request("prompt is required")
            if account_id and not self._ensure_scope_for_account(account_id, path):
                return
            if provider not in {"", "codex", "claude"}:
                return self._bad_request("provider must be codex or claude")
            if not provider:
                provider = os.getenv("CONTROL_PLANE_CHAT_DEFAULT_PROVIDER", "codex").strip().lower()
            provider_cmd_var = (
                "CONTROL_PLANE_CHAT_BRIDGE_CODEX_CMD"
                if provider == "codex"
                else "CONTROL_PLANE_CHAT_BRIDGE_CLAUDE_CMD"
            )
            bridge_cmd = os.getenv(provider_cmd_var, "").strip() or os.getenv("CONTROL_PLANE_CHAT_BRIDGE_CMD", "").strip()
            if not bridge_cmd:
                # Local safe default bridge in this repository.
                local_bridge = THIS_DIR / "chat_bridge_local.sh"
                if local_bridge.exists():
                    # Use shlex.quote to properly escape paths with spaces
                    bridge_cmd = f"{shlex.quote(str(local_bridge))} {provider}"
            if not bridge_cmd:
                return self._bad_request(
                    f"chat bridge command not configured for provider '{provider}' "
                    f"(set {provider_cmd_var} or CONTROL_PLANE_CHAT_BRIDGE_CMD)"
                )
            timeout_raw = os.getenv("CONTROL_PLANE_CHAT_BRIDGE_TIMEOUT_SEC", "45").strip()
            try:
                timeout_sec = max(5, min(180, int(timeout_raw)))
            except ValueError:
                timeout_sec = 45
            final_prompt = prompt
            if account_id:
                final_prompt = f"[account_id={meta.normalize_account_id(account_id)}]\\n{prompt}"
            if model:
                final_prompt = f"[model={model}]\\n{final_prompt}"
            final_prompt = f"[provider={provider}]\\n{final_prompt}"
            try:
                cmd_parts = shlex.split(bridge_cmd)
            except ValueError:
                return self._bad_request("invalid CONTROL_PLANE_CHAT_BRIDGE_CMD")
            if not cmd_parts:
                return self._bad_request("invalid CONTROL_PLANE_CHAT_BRIDGE_CMD")
            # Validate the executable exists before running
            executable_path = Path(cmd_parts[0])
            if not executable_path.is_absolute():
                # For relative paths, check if it's in PATH
                import shutil
                if not shutil.which(cmd_parts[0]):
                    return self._send(
                        500,
                        {
                            "error": "chat_bridge_not_found",
                            "message": f"Chat bridge executable not found: {cmd_parts[0]}",
                            "hint": "Ensure the path has no unescaped spaces and the file exists",
                        },
                    )
            elif not executable_path.exists():
                return self._send(
                    500,
                    {
                        "error": "chat_bridge_not_found",
                        "message": f"Chat bridge executable not found: {cmd_parts[0]}",
                        "hint": "Path contains spaces - ensure CONTROL_PLANE_CHAT_BRIDGE_*_CMD is properly quoted",
                    },
                )
            try:
                proc = subprocess.run(
                    cmd_parts,
                    input=final_prompt,
                    capture_output=True,
                    text=True,
                    timeout=timeout_sec,
                    check=False,
                )
            except subprocess.TimeoutExpired:
                return self._send(504, {"error": "chat_timeout", "timeout_sec": timeout_sec})
            except OSError as exc:
                return self._send(
                    500,
                    {
                        "error": "chat_bridge_exec_error",
                        "message": str(exc),
                    },
                )
            stdout = (proc.stdout or "").strip()
            stderr = (proc.stderr or "").strip()
            if proc.returncode != 0:
                return self._send(
                    500,
                    {
                        "error": "chat_bridge_failed",
                        "returncode": proc.returncode,
                        "stderr": stderr[:2000],
                        "stdout": stdout[:1000],
                    },
                )
            conn = meta.db_connect()
            meta.db_init(conn)
            meta.db_log_action(
                conn=conn,
                action="chat_terminal",
                entity_type="chat",
                entity_id=f"chat_{int(datetime.now(timezone.utc).timestamp())}",
                ad_account_id=meta.normalize_account_id(account_id) if account_id else None,
                status="success",
                detail=json.dumps({"prompt_len": len(prompt), "bridge_cmd": cmd_parts[0]}),
                actor="chat:terminal",
            )
            conn.commit()
            conn.close()
            return self._ok(
                {
                    "ok": True,
                    "mode": "terminal",
                    "provider": provider,
                    "account_id": meta.normalize_account_id(account_id) if account_id else None,
                    "output": stdout,
                }
            )

        self._not_found()


def main():
    parser = argparse.ArgumentParser(description="Meta Ads Control Plane API")
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    parser.add_argument("--port", default=8787, type=int, help="Bind port (default: 8787)")
    args = parser.parse_args()

    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"Control plane API listening on http://{args.host}:{args.port}")
    print("Press Ctrl+C to stop")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
