# PRD: Intelligent Client Group Management System

## 1. Product Vision
Build an operations control system for client communication groups that converts chat noise into accountable execution. The system must ensure no demand is lost, ownership is explicit, progress is traceable, and closure is validated by the client.

## 2. Users
- Client stakeholders (requesters)
- Internal delivery team (executors)
- Account/operations managers (owners)
- Leadership (visibility and performance tracking)

## 3. Core Jobs To Be Done
1. "As a manager, I need every client request converted into a trackable task so nothing gets lost in chat threads."
2. "As an executor, I need clear delegation, SLA, and status so I can respond predictably."
3. "As a client, I need transparent updates and explicit closure confirmation."
4. "As leadership, I need reliable operational reporting on responsiveness, execution time, and backlog."

## 4. Functional Requirements
### FR-1 Role Identification per Group
- Register and maintain participants and roles: `client`, `internal_team`, `owner`
- Support multiple clients and multiple internal users per group
- Persist role mapping for downstream classification, routing, and reporting

### FR-2 Message Understanding and Intent Classification
- Ingest incoming messages from client groups
- Read recent conversation context before classification
- Classify intent as: `pedido`, `duvida`, `reclamacao`, `nova_tarefa`, `feedback`
- When ambiguity is high, ask a clarification question before delegation

### FR-3 Structured Task Creation
- Convert actionable messages into structured tasks with:
  - client
  - request summary
  - context
  - owner (if known)
  - priority
  - suggested due date
  - status (`aberto`, `em_execucao`, `concluido`, `aguardando_confirmacao_cliente`)
- Persist immutable linkage to source messages for traceability

### FR-4 Internal Delegation via Discord
- Post created tasks to a configured Discord channel in standard format
- Parse internal team replies (`confirmed`, `need_info`, `deadline_set`, `done`)
- Update task state and send standardized client status updates
- Respect Discord rate limits and permission/role hierarchy constraints during automation

### FR-5 Automated Follow-up and SLA Control
- Trigger automated follow-up when:
  - no team response in SLA window
  - due date exceeded
  - no status update for configured stale threshold
- Escalate to owner after configurable retry policy

### FR-6 Closed-Loop Resolution
- After team marks execution complete, notify client and request confirmation
- Keep task open until explicit client confirmation
- Re-open or move back to execution if client reports unresolved status

### FR-7 Operational Reporting
- Internal reporting:
  - tasks by client
  - average first response time
  - average execution time
  - overdue demand count
  - backlog by owner
- Client reporting (weekly):
  - delivered items
  - pending items
  - next steps

## 5. Non-Functional Requirements
- Full task/message audit trail with timestamps and actors
- Idempotent processing for repeated webhook events
- Reliable retries and backoff for external integrations (WhatsApp/Discord)
- Deterministic status transitions with validation rules
- PII-aware logging and least-privilege access

## 6. Scope Boundaries (What this is not)
- Not a generic chatbot
- Not a full CRM
- Not a marketing automation suite
- Not shallow auto-reply automation

## 7. Success Metrics
- Zero lost client demands (all actionable messages mapped to task IDs)
- >=95% of tasks with owner + SLA assigned
- Reduced average response and execution times
- Increased on-time closure confirmation rate

## 8. Milestones
- M1: Brownfield planning artifacts complete (scope + PRD + architecture)
- M2: Core event ingestion + task lifecycle + Discord delegation
- M3: Follow-up automation + closure confirmation workflow
- M4: Reporting layer + QA hardening + rollout
