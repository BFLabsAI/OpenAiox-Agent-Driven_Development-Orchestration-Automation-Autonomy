# Meta Ads Control Plane API

Local HTTP API served by `ControlPlaneApi.py`.

## Run

```bash
uv run ~/.claude/skills/MetaAds/tools/ControlPlaneApi.py --host 127.0.0.1 --port 8787
# UI: http://127.0.0.1:8787/app
```

UI includes admin controls for key registry management (create/list/revoke).

One-command local launcher (start + readiness + endpoint summary + live status tail):

```bash
./BF-OS/.agents/skills/metaads/tools/run_control_plane_local.sh
# optional: STOP_ON_EXIT=true ./BF-OS/.agents/skills/metaads/tools/run_control_plane_local.sh
```

Companion stop helper:

```bash
./BF-OS/.agents/skills/metaads/tools/stop_control_plane_local.sh
```

Managed run scripts:

```bash
./BF-OS/.agents/skills/metaads/tools/start_control_plane.sh
./BF-OS/.agents/skills/metaads/tools/control_plane_healthcheck.sh
./BF-OS/.agents/skills/metaads/tools/stop_control_plane.sh
```

## Core Endpoints

- `GET /health`
- `GET /policy`
- `GET /guardrails`
- `GET /db/summary`
- `GET /logs/actions?limit=100`
- `GET /logs/actions/export?limit=500` (CSV)
- `GET /auth/keys?include_revoked=false` (admin)
- `GET /auth/session/me`
- `GET /metrics` (Prometheus-style text counters)
- `GET /alerts/health` (aggregated warnings from metrics + action logs)
- `POST /chat/terminal` (local terminal bridge chat)

## Entity Endpoints

- `GET /entities/businesses`
- `GET /entities/ad-accounts`
- `GET /entities/pages`
- `GET /entities/pixels?account_id=act_...`
- `GET /entities/creatives?account_id=act_...`
- `GET /creatives/lineage?creative_id=...&account_id=act_...`

## Campaign Endpoints

- `GET /campaigns?account_id=act_...&source=db|api`
- `POST /campaigns/sync?account_id=act_...&account_limit=10`
- `POST /campaigns/pause`
- `POST /campaigns/resume`

Pause/Resume body:

```json
{
  "account_id": "act_...",
  "campaign_id": "2385...",
  "confirm": true
}
```

## Creative Endpoints

- `POST /creatives/sync?account_id=act_...&account_limit=10`
- `POST /creatives/upload` (multipart form)
- `POST /creatives/validate`
- `POST /creatives/link-campaign`
- Approve path enforces validation before status transition to `approved`

Multipart fields:
- `account_id` (text)
- `file` (1..N files)

## Reporting Endpoints

- `GET /reports/summary?account_id=act_...&days=7`
- `GET /reports/campaigns?account_id=act_...&days=7`
- `GET /reports/campaigns/export?account_id=act_...&days=7` (CSV)
- `POST /reports/generate?account_id=act_...&days=7` (markdown report file path)
- `POST /reports/generate-scheduled?account_id=act_...` (daily + weekly markdown reports)

## Sync Endpoints

- `POST /sync?pixel_account_limit=10&skip_pages=true|false&skip_pixels=true|false`

## Auth Key Endpoints (admin)

- `POST /auth/keys/create`
- `POST /auth/keys/revoke`
- `POST /auth/session/create`
- `POST /auth/session/revoke`

Create body:

```json
{
  "role": "operator",
  "label": "automation-bot",
  "account_ids": ["act_123..."],
  "allow_global": false
}
```

Revoke body:

```json
{
  "key_id": "ak_1234abcd..."
}
```

Session create body:

```json
{
  "api_key": "bfos_operator_...",
  "ttl_hours": 12
}
```

## Security Model (RBAC + API Key)

Write operations are protected by:
- `Authorization: Bearer <CONTROL_PLANE_ADMIN_KEY | CONTROL_PLANE_OPERATOR_KEY>` (or `X-API-Key`)
- `X-Operator-Role` is only used when `CONTROL_PLANE_REQUIRE_AUTH=false`

Server env flags:
- `CONTROL_PLANE_REQUIRE_AUTH=true` (default)
- `CONTROL_PLANE_ADMIN_KEY=<strong-random-secret>`
- `CONTROL_PLANE_OPERATOR_KEY=<strong-random-secret>` (optional but recommended)
- `CONTROL_PLANE_API_KEY=<legacy alias for admin key>`
- `CONTROL_PLANE_WRITE_RATE_LIMIT_PER_MIN=120` (per actor + write route)
- `CONTROL_PLANE_ALLOWED_ACCOUNT_IDS=act_123,act_456` (write allowlist)
- `CONTROL_PLANE_KILL_SWITCH=false` (when true blocks campaign resume actions)
- `CONTROL_PLANE_BLOCK_RESUME=false` (explicit resume-action block)
- `CONTROL_PLANE_CHAT_BRIDGE_CMD` (command used by `/chat/terminal`; reads prompt from stdin and writes response to stdout)
- `CONTROL_PLANE_ALLOW_ANON_CHAT=false` (when true, localhost can call `/chat/terminal` without API key)
- `CONTROL_PLANE_CHAT_BRIDGE_TIMEOUT_SEC=45` (terminal bridge timeout)
- `CONTROL_PLANE_ALLOW_ANON_LOCAL_OPERATOR=false` (when true, localhost can call most write endpoints without API key; key management stays protected)
- `CONTROL_PLANE_CHAT_DEFAULT_PROVIDER=codex` (`codex|claude`)
- `CONTROL_PLANE_CHAT_BRIDGE_CODEX_CMD` (provider-specific command for codex)
- `CONTROL_PLANE_CHAT_BRIDGE_CLAUDE_CMD` (provider-specific command for claude)

When auth is enabled:
- DB key registry is checked first (active keys only).
- Env keys are fallback only.
- If a DB key has `account_ids`, write actions are restricted to those accounts.
- Scoped keys with `allow_global=false` cannot run global actions like `/sync` without account context.

Role policies:
- `operator`: sync, report generation, creative upload/review, operator commands
- `admin`: campaign pause/resume, creative approve/reject, destructive confirm actions

Inspection endpoints:
- `GET /health` returns security mode summary
- `GET /policy` returns role-to-endpoint write policy

## Key Rotation

```bash
# Dry run (prints new key only)
./BF-OS/.agents/skills/metaads/tools/rotate_control_plane_key.sh

# Apply to .env + backup
APPLY=true ./BF-OS/.agents/skills/metaads/tools/rotate_control_plane_key.sh
```

## launchd (macOS)

Render LaunchAgents templates:

```bash
set -a; source .env; set +a
ACCOUNT_ID="$META_ADS_ACCOUNT_ID" ./BF-OS/.agents/skills/metaads/tools/install_launchd_templates.sh
```

Templates:
- `tools/launchd/com.bfos.metaads.controlplane.plist.template`
- `tools/launchd/com.bfos.metaads.report.daily.plist.template`
- `tools/launchd/com.bfos.metaads.report.weekly.plist.template`

## Operator Endpoint

- `POST /operator/command`
- `POST /chat/terminal`

Body:

```json
{
  "account_id": "act_...",
  "command": "list campaigns"
}
```

Terminal chat body:

```json
{
  "account_id": "act_...",
  "prompt": "Give me 7-day insights and what to change next."
}
```

Supported commands:
- `list accounts`
- `list pages`
- `list campaigns`
- `sync entities`
- `sync campaigns`
- `sync creatives`
- `validate creative <id>`
- `link creative <creative_id> campaign <campaign_id>`
- `summary 7`
- `generate report 7`
- `generate scheduled reports`
- `weekly report`
- `daily report`
- `confirm pause campaign <id>`
- `confirm resume campaign <id>`
