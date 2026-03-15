# Functional Requirements

## FR-1 Role Identification
- Map participants to `client`, `internal_team`, `owner`

## FR-2 Message Understanding
- Context-aware classification: `pedido`, `duvida`, `reclamacao`, `nova_tarefa`, `feedback`
- Clarify before delegating when ambiguous

## FR-3 Structured Task Creation
- Create traceable task with owner, SLA, status, context, source linkage

## FR-4 Discord Delegation
- Send standardized task cards to internal Discord channel
- Parse team responses and sync status

## FR-5 Follow-up and SLA
- Auto-remind/escalate for no response, overdue deadline, stale updates

## FR-6 Closure Loop
- Close only after explicit client confirmation

## FR-7 Reporting
- Internal ops metrics + weekly client summary
