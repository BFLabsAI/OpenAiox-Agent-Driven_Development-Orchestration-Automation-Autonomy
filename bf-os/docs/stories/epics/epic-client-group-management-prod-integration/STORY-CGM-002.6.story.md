# Story: Durable Queue Worker, Retry Policy, and Dead-Letter Replay

## Story ID
STORY-CGM-002.6

## Epic
EPIC-CGM-002

## Status
Draft

## Scope
- Move outbound and heavy processing to queue-backed worker
- Implement durable retry schedule and dead-letter storage
- Build replay workflow for dead-lettered messages

## Acceptance Criteria
1. Inbound API acknowledges fast and enqueues processing work.
2. Retry attempts persist across process restarts.
3. Dead-letter records include payload, error class, attempts, and timestamps.
4. Replay command/job can requeue selected dead-letter items safely.
5. Failure-injection tests validate queue, retry, and replay behavior.
