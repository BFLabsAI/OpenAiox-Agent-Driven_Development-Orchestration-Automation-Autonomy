# Client Group Manager Service

Stories `STORY-CGM-001.1` to `STORY-CGM-001.6` complete.

## Implemented capabilities
- WhatsApp inbound ingestion + structured triage + idempotent task creation
- Discord delegation with retries, `Retry-After` handling, and permission-aware failure behavior
- Discord inbound parsing and task status synchronization
- SLA follow-up/escalation automation
- Client confirmation loop (`resolved_yes` closes, `resolved_no` reopens)
- Internal KPI reports and client weekly summary generation
- Reliability hardening: dead-letter logging, immutable transition metadata, health metrics

## Main endpoints
- `POST /events/whatsapp`
- `POST /tasks/{task_id}/dispatch/discord`
- `POST /events/discord`
- `POST /jobs/sla-check`
- `POST /events/client-confirmation`
- `POST /jobs/client-confirmation-reminders`
- `GET /reports/internal`
- `POST /jobs/reports/client-weekly`
- `GET /metrics/health`
- `POST /jobs/alerts/health`

## Run/Deploy Checklist
1. Secrets and environment
- Copy `.env.example` to `.env` and set:
- `DB_PATH`
- `TRIAGE_CONFIDENCE_THRESHOLD`
- `DISCORD_BOT_TOKEN`
- `DISCORD_API_BASE`
- `DISCORD_HTTP_TIMEOUT_SECONDS`
- `ALERT_WEBHOOK_URL` (required for alert delivery)

2. Install and migrate
```bash
cd BF-OS/apps/client-group-manager-service
make setup
make migrate
```

3. Local run
```bash
make run
```

4. Tests and smoke
```bash
make test
make smoke
```

5. Alert configuration validation
```bash
curl -sS -X POST "http://127.0.0.1:8081/jobs/alerts/health" \
  -H "Content-Type: application/json" \
  -d '{"stale_minutes":120,"max_failed_dispatches":0,"max_stale_tasks":0}'
```
- Expected during forced-threshold validation: `{"alerted":true,...}` if alert conditions are met and webhook is configured.
