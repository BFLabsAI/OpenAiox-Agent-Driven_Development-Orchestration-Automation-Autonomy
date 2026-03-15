# Implementation Pipeline (PM-Orchestrated)

## Goal
Deliver the Client Group Management system in a controlled sequence with explicit quality gates and no scope drift.

## Inputs (must exist before coding)
- `project-scope-group-manager.md`
- `prd.md`
- `architecture.md`
- `whatsapp-integration-contract.md`
- `webhook-event-mapping.md`
- `discord-integration-contract.md`
- `idempotency-and-loop-prevention.md`
- `task-state-machine.md`
- `error-handling-and-retries.md`
- `security-and-secrets.md`
- Story backlog `STORY-CGM-001.1` to `STORY-CGM-001.6`

## Delivery Cadence
- One story in active implementation at a time.
- Next story starts only after gate pass on current story.
- Freeze contracts during story execution; change only through explicit PM decision.

## Phase 0: Environment Readiness
Owner: PM + DevOps

### Checklist
- WhatsApp gateway selected and OpenAPI reference available
- Discord path selected (Rube/discordbot and/or discord-mcp)
- MCP config present (`.mcp.json` + secrets provisioned)
- Instance tokens available through secret manager
- DB migration strategy approved

### Gate 0 (Go/No-Go)
- Go if all secrets, endpoints, and runtime dependencies are reachable

## Phase 1: Story 001.1 (Inbound triage + task creation)
Owner: Dev

### Build
- Implement `POST /events/whatsapp`
- Persist raw inbound events with dedup key
- Add Agno triage schema + classification step
- Create task rows for actionable messages

### Validate
- Unit tests for classification mapping
- Integration tests for idempotency and task creation

### Exit Criteria
- AC 1-7 from `STORY-CGM-001.1.story.md` pass
- Story status moves `Draft -> Review`

## Phase 2: Story 001.2 (Discord delegation + status sync)
Owner: Dev

### Build
- Implement Discord dispatch adapter
- Post standardized task cards
- Parse team replies into task events

### Validate
- Rate limit handling and Retry-After support
- Non-retryable permission/hierarchy failures surfaced

### Exit Criteria
- AC 1-9 from `STORY-CGM-001.2.story.md` pass

## Phase 3: Story 001.3 (SLA follow-up + escalation)
Owner: Dev

### Build
- Scheduled SLA checks
- Reminder/escalation jobs and event logging

### Exit Criteria
- Threshold calculations and escalation routes tested

## Phase 4: Story 001.4 (Client closure loop)
Owner: Dev

### Build
- Confirmation workflow
- Reopen path when unresolved

### Exit Criteria
- State transition compliance with `task-state-machine.md`

## Phase 5: Story 001.5 (Reporting)
Owner: Dev

### Build
- Internal KPI endpoints
- Weekly client summary generation

### Exit Criteria
- Deterministic metrics and reproducible windows validated

## Phase 6: Story 001.6 (Hardening)
Owner: Dev + QA

### Build
- End-to-end idempotency checks
- Dead-letter + replay tooling
- Security and observability baselines

### Exit Criteria
- Recovery runbook proven on simulated failures

## Quality Gates
- Gate A: Story-level acceptance criteria complete
- Gate B: Regression suite green
- Gate C: Operational readiness review (alerts, logs, runbook)
- Gate D: PM sign-off for next story activation

## PM Control Rules
- No new feature work while current story is in `Review` with failing gate
- Any contract change triggers a story impact review
- Any incident during rollout creates backlog item tagged `hardening`

## Immediate Next Step
Implementation phases are complete (`STORY-CGM-001.1` to `STORY-CGM-001.6`).
Operate via `RUNBOOK.md` and release checks in `GATE-STATUS.md`.
