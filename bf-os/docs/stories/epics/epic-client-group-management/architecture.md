# Architecture: Intelligent Client Group Management (Agno)

## 1. Architecture Overview
This solution uses Agno as the agent framework layer and AgentOS as the runtime/API layer. The system is event-driven: chat events become normalized messages, then workflow-driven task lifecycle transitions, then outbound updates and reports.

## 2. Core Components
### 2.1 Ingestion and Connectors
- `whatsapp-adapter`: receives inbound group messages (webhook/poller)
- `discord-adapter`: posts task delegations and receives internal updates
- `scheduler`: triggers SLA checks, stale checks, weekly reporting

### 2.1.1 Discord Adapter Profile
- Integration path: Rube MCP with `discordbot` toolkit (primary), `discord` toolkit (fallback)
- Session startup requirement: call `RUBE_SEARCH_TOOLS` first, then verify `RUBE_MANAGE_CONNECTIONS` is `ACTIVE`
- Core operations:
  - resolve guild/channel
  - create delegation message
  - parse team response and map to task event
- Identifier contract: all Discord snowflakes persisted as strings (`guild_id`, `channel_id`, `message_id`, `user_id`, `role_id`)
- See `discord-integration-contract.md` for exact sequence and permissions

### 2.2 Agno Layer
- `triage_agent` (Agent): classifies message intent and extracts structured demand fields
- `clarification_agent` (Agent): asks for clarification when intent confidence is low
- `delegation_agent` (Agent): generates standardized internal delegation payloads
- `closure_agent` (Agent): conducts client confirmation and closure loop
- `reporting_agent` (Agent): composes internal/client report narratives
- `group_ops_workflow` (Workflow): orchestrates end-to-end lifecycle with deterministic state transitions

### 2.3 Runtime Layer (AgentOS)
- FastAPI endpoints for inbound events and operator actions
- SSE-compatible event output for monitoring/ops UI
- Middleware for auth and role enforcement

### 2.4 Data Layer
- PostgreSQL (recommended) for production state and audit
- Main entities:
  - `groups`
  - `participants`
  - `messages`
  - `tasks`
  - `task_events`
  - `sla_policies`
  - `followup_jobs`
  - `report_runs`

## 3. Workflow Design (Agno)
### 3.1 Inbound Message Pipeline
1. Receive message and persist raw event
2. Load recent thread context and participant role
3. Run `triage_agent` with structured output schema
4. If ambiguous, route to `clarification_agent` and wait for reply
5. If actionable, create task record and emit delegation request

### 3.2 Delegation and Execution Pipeline
1. Post standardized task card into Discord channel
2. Parse team response into status events
3. Update task status and notify client with current position
4. Re-evaluate SLA timers on each status change

### 3.3 Follow-up and Escalation Pipeline
1. Scheduled check scans pending tasks
2. Trigger automated reminders when thresholds are hit
3. Escalate to owner when retries exhausted

### 3.4 Closure Pipeline
1. On internal `done`, send closure message to client
2. Ask explicit confirmation (`resolved_yes` / `resolved_no`)
3. Close only on positive confirmation

## 4. Agno Implementation Strategy
### 4.1 Structured I/O
Use Pydantic schemas for deterministic outputs:
- `IntentClassification`
- `TaskDraft`
- `DelegationPayload`
- `ClosureDecision`
- `ReportSummary`

### 4.2 Memory and State
- Persist conversation/session state in DB-backed Agent/Workflow sessions
- Store user-level memory for recurring client preferences and communication norms
- Keep source message references in every task event for complete traceability

### 4.3 MCP and Tooling
- MCP tools for Discord operations and optional data utilities
- Explicit connection lifecycle management (`connect`/`close`) for reliability

## 5. API Surface (AgentOS)
- `POST /events/whatsapp` -> ingest new client message
- `POST /events/discord` -> ingest team action/update
- `POST /tasks/{id}/confirm` -> operator/client confirmation updates
- `GET /tasks` -> filterable operational list
- `GET /reports/internal` -> internal operational metrics
- `GET /reports/client/{client_id}` -> weekly client summary

## 6. State Machine (Task Lifecycle)
- `aberto` -> `em_execucao` -> `aguardando_confirmacao_cliente` -> `concluido`
- Any state -> `bloqueado` (if dependency missing)
- `aguardando_confirmacao_cliente` -> `em_execucao` (if client says unresolved)

## 7. Reliability and Safety
- Idempotency key on all inbound events
- Retry with exponential backoff for outbound Discord/WhatsApp actions
- Dead-letter queue/table for failed dispatches
- Audit log for every status transition and external message
- Discord-specific controls:
  - Respect per-route rate limits and `Retry-After` on 429
  - Do not retry permission/hierarchy failures without configuration change
  - Do not attempt message edits for messages not authored by the automation bot

## 8. Security
- JWT on AgentOS endpoints
- Role-based access: viewer, operator, manager
- Secrets from environment/secret manager only
- No plaintext credentials persisted in docs or DB records
- Discord automation credentials (bot/webhook tokens) are treated as secrets with masked logging
- Least privilege for bot roles and channel-scoped access

## 9. Delivery Plan (Brownfield)
- Phase A: Baseline schemas + ingestion endpoints + triage pipeline
- Phase B: Discord delegation + status parsing + client update loop
- Phase C: SLA automation + escalation
- Phase D: closure confirmation + reporting + QA hardening
