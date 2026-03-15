# Implementation Pipeline (EPIC-CGM-002)

## Phase 0 - Prerequisites
- Obtain Uazapi staging credentials and subdomain
- Provision Postgres and queue environment
- Validate network egress policy to Uazapi endpoints

## Phase 1 - Gateway foundation
- `STORY-CGM-002.1`: Uazapi typed client, auth headers, error mapping
- `STORY-CGM-002.2`: instance init/connect/status checks and readiness endpoint

## Phase 2 - Inbound/outbound contracts
- `STORY-CGM-002.3`: webhook registration, secret verification, normalized events
- `STORY-CGM-002.4`: outbound send flows (`/send/text` + required variants), reconciliation

## Phase 3 - Runtime/data hardening
- `STORY-CGM-002.5`: Postgres migration, schema parity, transactional safeguards
- `STORY-CGM-002.6`: queue worker, durable retries, DLQ + replay tooling

## Phase 4 - Verification and security
- `STORY-CGM-002.7`: integration and E2E suites on staging gateway
- `STORY-CGM-002.8`: secrets rotation, least privilege, audit controls

## Exit Gate
- All stories `Done`
- `gate_prod` pass
- Production cutover approved
