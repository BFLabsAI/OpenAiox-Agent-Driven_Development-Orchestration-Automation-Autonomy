# Epic: Client Group Management Production Integration

## Epic ID
EPIC-CGM-002

## Status
Planned

## Objective
Close the production gaps for WhatsApp gateway integration and data/runtime reliability so the system can operate against real Uazapi instances with durable processing.

## Problem Statement
Current implementation has business logic but is missing production-grade gateway integration and runtime foundations:
- No real Uazapi client/auth flow in runtime
- No webhook verification and lifecycle management
- SQLite instead of production Postgres
- In-process retries instead of durable queue/worker
- No certified E2E gateway validation

## Target Outcome
A production-integrated backend where:
- Uazapi instance lifecycle is managed and validated
- WhatsApp inbound/outbound flows are real and auditable
- Data persists in Postgres with managed migrations
- Retry/dead-letter/replay are durable via worker queue
- E2E tests pass against staging gateway before cutover

## Uazapi Scope (from OpenAPI)
Required endpoint families to integrate in this epic:
- Instance lifecycle: `/instance/init`, `/instance/connect`, `/instance/status`, `/instance/disconnect`
- Webhooks: `/webhook`, `/globalwebhook`
- Outbound messaging: `/send/text`, `/send/media`, `/send/contact`, `/send/location`
- Message ops (as needed for reconciliation): `/message/find`, `/message/markread`

## Definition of Done
- All stories in this epic are `Done`
- Staging E2E against Uazapi pass
- Backpressure/retry/dead-letter behavior validated under failure simulation
- Production cutover checklist signed by PM + engineering owner
