# Story: Persistent API Key Registry and Revocation

## Story ID
STORY-APMS-001.9

## Status
Done

## Objective
Replace static env-only auth keys with a persistent SQLite key registry supporting multi-key roles, revocation, and key lifecycle audit history.

## Acceptance Criteria
- [x] `api_keys` table created and backward-compatible migration applied
- [x] Control plane auth resolves role from active DB keys (env fallback retained)
- [x] Admin endpoints support key create/list/revoke workflows
- [x] Key lifecycle events are logged to `action_logs`
- [x] QA smoke includes DB key path validation and revocation test

## Implementation Notes (2026-02-22)
- Added `api_keys` table and DB helpers in `tools/Publish.py`:
  - `db_create_api_key`, `db_list_api_keys`, `db_get_api_key_by_hash`, `db_revoke_api_key`, `db_touch_api_key`
- Updated `tools/ControlPlaneApi.py` auth resolver:
  - DB key registry first, env key fallback
  - key-derived effective role in auth mode
  - optional per-key account scope enforcement (`account_ids`, `allow_global`)
- Added admin key management endpoints:
  - `GET /auth/keys`
  - `POST /auth/keys/create`
  - `POST /auth/keys/revoke`
- Added key-management controls in `tools/ControlPlaneUI.html` (create/list/revoke).
- Extended `qa_release_smoke.sh` to validate DB key creation and revocation.
