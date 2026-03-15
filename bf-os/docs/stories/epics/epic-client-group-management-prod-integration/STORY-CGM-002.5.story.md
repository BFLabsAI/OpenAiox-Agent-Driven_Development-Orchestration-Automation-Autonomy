# Story: Postgres Migration and Repository Hardening

## Story ID
STORY-CGM-002.5

## Epic
EPIC-CGM-002

## Status
Draft

## Scope
- Replace SQLite runtime with Postgres for production
- Add migration framework and schema versioning
- Ensure transaction and concurrency correctness under load

## Acceptance Criteria
1. Runtime supports Postgres DSN and connection pooling.
2. Migration process is deterministic and reversible by version.
3. Schema includes indexes and constraints for idempotency and event queries.
4. Concurrent duplicate webhook processing remains idempotent.
5. Migration and repository tests pass in CI.
