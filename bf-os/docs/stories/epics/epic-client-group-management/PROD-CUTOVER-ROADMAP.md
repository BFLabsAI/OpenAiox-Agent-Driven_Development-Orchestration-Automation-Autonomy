# Production Cutover Roadmap (Client Group Management)

## Why this exists
`EPIC-CGM-001` completed application-layer capabilities, but full production readiness still requires gateway/runtime/release completion.

## Remaining Program
1. `EPIC-CGM-002` Production Integration
- Uazapi real integration
- Postgres and durable workers
- Staging contract + E2E validation

2. `EPIC-CGM-003` Release & Operations
- CI/CD promotion controls
- Dashboards and alert routing
- Canary + rollback + go-live signoff

## Critical Missing Areas Mapped to Stories
- Uazapi auth/client and endpoint integration: `STORY-CGM-002.1`, `STORY-CGM-002.2`, `STORY-CGM-002.4`
- Webhook verification and mapping hardening: `STORY-CGM-002.3`
- Production database migration: `STORY-CGM-002.5`
- Durable async processing and DLQ replay: `STORY-CGM-002.6`
- Staging gateway E2E certification: `STORY-CGM-002.7`
- Secrets hardening and rotation: `STORY-CGM-002.8`
- Production release operations: `STORY-CGM-003.1` to `STORY-CGM-003.4`

## Suggested Execution Order
1. Finish `EPIC-CGM-002`
2. Finish `EPIC-CGM-003`
3. Execute go-live signoff package
