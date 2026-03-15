# Runbook - Client Group Management

## Production Run/Deploy Checklist
1. Secrets and env
- [ ] Set `DB_PATH` (persistent volume path)
- [ ] Set `TRIAGE_CONFIDENCE_THRESHOLD` (default `0.70`)
- [ ] Set `DISCORD_BOT_TOKEN`
- [ ] Set `DISCORD_API_BASE` (default `https://discord.com/api/v10`)
- [ ] Set `DISCORD_HTTP_TIMEOUT_SECONDS` (default `10`)
- [ ] Set `ALERT_WEBHOOK_URL` (required for alert delivery)

2. Migration
- [ ] From `BF-OS/apps/client-group-manager-service`, run `make migrate`
- [ ] Confirm migration output: `migration_applied db_path=...`

3. Local/prod-equivalent run
- [ ] Run `make setup` (first run only)
- [ ] Start service with `make run`
- [ ] Confirm `GET /health` returns `{"status":"ok"}`

4. Smoke validation
- [ ] Run `make smoke` against running service (`BASE_URL` defaults to `http://127.0.0.1:8081`)
- [ ] Confirm smoke output `smoke_ok`
- [ ] Confirm `GET /metrics/health` responds `200`

5. Alert configuration validation
- [ ] With `ALERT_WEBHOOK_URL` set, call `POST /jobs/alerts/health`
- [ ] Use low thresholds during validation (`max_failed_dispatches=0`, `max_stale_tasks=0`)
- [ ] Confirm response includes `alerted=true` when threshold exceeded
- [ ] Revert thresholds to operational defaults after validation

6. Release gate
- [ ] Confirm tests are green: `make test`
- [ ] Confirm all stories `STORY-CGM-001.1` to `STORY-CGM-001.6` are `Done`
- [ ] Mark deployment window complete in `GATE-STATUS.md`

## Top Failure Modes
1. `discord_dispatch_failure`
- Symptoms: dispatch endpoint returns `failed`, dead-letter entries grow.
- Immediate action: inspect `dead_letters` and `discord_dispatches` tables.
- Recovery: validate connection/toolkit (`discordbot`), fix permission/hierarchy, replay dispatch.

2. `webhook_duplicate_or_drift`
- Symptoms: unexpected duplicate processing or invalid payload rejections.
- Immediate action: inspect idempotency keys and inbound payload shape.
- Recovery: enforce idempotency key correctness; update parser/mapping contract.

3. `sla_escalation_spike`
- Symptoms: `sla_escalation` events increase sharply.
- Immediate action: inspect backlog and overdue queue.
- Recovery: rebalance ownership, adjust cadence thresholds, validate notification channel health.

## Replay Procedure
1. Query `dead_letters` by category and recent window.
2. Reconstruct payload from `payload_json`.
3. Re-dispatch via appropriate endpoint/tooling after root-cause fix.
4. Verify successful task event and close incident.

## Health Checks
- `GET /health`
- `GET /metrics/health`
- `GET /reports/internal`

## Escalation Policy Baseline
- First follow-up at SLA breach.
- Escalate after `max_followups`.
- Track every action in `task_events` for auditability.
