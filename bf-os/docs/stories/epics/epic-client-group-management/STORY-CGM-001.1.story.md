# Story: Inbound Triage and Task Creation Pipeline (Agno)

## Story ID
STORY-CGM-001.1

## Epic
Intelligent Client Group Management

## Status
Done

## User Story
As an operations manager,
I want inbound client group messages to be classified and converted into structured tasks,
so that every real demand becomes traceable and assignable.

## Scope
Implement the first vertical slice:
1. Receive inbound message event
2. Load recent context + participant role
3. Classify intent with Agno agent structured output
4. If actionable, create task record with normalized fields

Out of scope for this story:
- Discord delegation
- Automated follow-up
- Client closure loop
- Reporting

## Acceptance Criteria
1. Endpoint `POST /events/whatsapp` accepts inbound payload and stores raw message event.
2. Message classification uses structured schema with labels: `pedido`, `duvida`, `reclamacao`, `nova_tarefa`, `feedback`.
3. If confidence below threshold, system stores `needs_clarification=true` and does not create task.
4. For actionable messages, system creates a `tasks` row containing: client, summary, context, owner (nullable), priority, suggested_due_at, status=`aberto`.
5. Created task contains a link to source message/event for traceability.
6. Duplicate inbound event (same idempotency key) does not create duplicate tasks.
7. Basic unit/integration tests cover: actionable creation, ambiguous classification path, idempotency path.

## Technical Notes
- Agno components:
  - `triage_agent` with `output_schema` for deterministic extraction
  - Workflow step in `group_ops_workflow` for inbound triage
- Runtime:
  - AgentOS endpoint + DB-backed state
- Initial confidence threshold: `0.70` (configurable)

## Deliverables
- Ingestion endpoint implementation
- Classification schema + agent wiring
- Task creation service/repository
- Migrations for `messages`, `tasks`, `task_events` (or equivalent existing table extension)
- Tests for core cases

## File List (to be updated by Dev)
- `BF-OS/apps/client-group-manager-service/app/main.py`
- `BF-OS/apps/client-group-manager-service/app/models.py`
- `BF-OS/apps/client-group-manager-service/app/classifier.py`
- `BF-OS/apps/client-group-manager-service/app/db.py`
- `BF-OS/apps/client-group-manager-service/app/service.py`
- `BF-OS/apps/client-group-manager-service/tests/test_story_001_1.py`
- `BF-OS/apps/client-group-manager-service/migrations/001_init.sql`
- `BF-OS/apps/client-group-manager-service/pyproject.toml`
- `BF-OS/apps/client-group-manager-service/README.md`

## Dev Notes
- Local and CI test execution validated as part of epic closeout.

## Definition of Done
- Acceptance criteria met
- Tests pass locally
- Story status updated to `Done`
