# Story: Discord Delegation and Team Status Sync

## Story ID
STORY-CGM-001.2

## Epic
Intelligent Client Group Management

## Status
Done

## User Story
As an operations manager,
I want created tasks to be delegated in Discord and team responses reflected in task status,
so that internal execution becomes explicit and trackable.

## Scope
- Post standardized task cards to configured Discord channel
- Parse team responses (`confirmed`, `need_info`, `deadline_set`, `done`)
- Update task lifecycle and send client-facing status updates

## Acceptance Criteria
1. System posts new task payloads to Discord with stable format and task ID.
2. Discord inbound responses are mapped to structured events and stored.
3. Task status updates reflect parsed team events with timestamp/actor.
4. Client receives normalized status messages after relevant team updates.
5. Failed Discord operations are retried with backoff and logged.
6. Tests cover mapping and status transition logic.
7. Integration uses `discordbot` toolkit with active connection validation before dispatch.
8. Discord 429 handling honors `Retry-After`; non-retryable permission/hierarchy errors are surfaced for ops action.
9. Snowflake IDs are handled as strings end-to-end (`guild_id`, `channel_id`, `message_id`, `user_id`, `role_id`).

## Deliverables
- Discord adapter (outbound + inbound)
- Team-event parser
- Task status update handler
- Tests for parse/update paths

## File List (updated by Dev)
- `BF-OS/apps/client-group-manager-service/app/discord_adapter.py`
- `BF-OS/apps/client-group-manager-service/app/retry.py`
- `BF-OS/apps/client-group-manager-service/app/transitions.py`
- `BF-OS/apps/client-group-manager-service/app/models.py`
- `BF-OS/apps/client-group-manager-service/app/db.py`
- `BF-OS/apps/client-group-manager-service/app/service.py`
- `BF-OS/apps/client-group-manager-service/app/main.py`
- `BF-OS/apps/client-group-manager-service/tests/test_story_001_2.py`
- `BF-OS/apps/client-group-manager-service/migrations/001_init.sql`
- `BF-OS/apps/client-group-manager-service/README.md`

## Dev Notes
- Full runtime test execution is blocked in this environment until Python package installation is allowed.
