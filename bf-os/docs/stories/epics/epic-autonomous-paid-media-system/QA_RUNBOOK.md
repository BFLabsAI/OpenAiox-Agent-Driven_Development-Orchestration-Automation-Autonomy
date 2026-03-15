# APMS QA Runbook

## Scope
Validate STORY-APMS-001.8 release readiness for security, regressions, and rollback.

## Preconditions
- `.env` configured with:
  - `META_ADS_ACCESS_TOKEN`
  - `META_ADS_ACCOUNT_ID`
  - `CONTROL_PLANE_ADMIN_KEY` (or legacy `CONTROL_PLANE_API_KEY`)
  - `CONTROL_PLANE_OPERATOR_KEY` (recommended)
  - `CONTROL_PLANE_REQUIRE_AUTH=true`
- `uv`, `jq`, `curl`, `rg` available.

## Automated Smoke Suite
```bash
set -a; source .env; set +a
./BF-OS/.agents/skills/metaads/tools/qa_release_smoke.sh
```

What this checks:
- Auth enforcement (`401` without API key on POST)
- RBAC enforcement (`403` for non-admin on admin actions)
- Report generation endpoints (single + scheduled)
- Operator command safety boundaries

## Manual Validation
1. Start API:
```bash
uv run ~/.claude/skills/MetaAds/tools/ControlPlaneApi.py --host 127.0.0.1 --port 8787
```
2. Open `http://127.0.0.1:8787/app`.
3. Fill `API Key` and set role:
   - `operator`: verify sync/report actions work.
   - `admin`: verify pause/resume and creative approve/reject.
4. Validate `GET /policy` and `GET /health` security block.
5. Validate newest report files exist in `Analytics/meta-ads/reports`.

## Exit Criteria
- Smoke suite passes end-to-end.
- No write endpoint accepts unauthorized requests.
- Admin-only actions blocked for operator role.
- Report artifacts generated and readable.
