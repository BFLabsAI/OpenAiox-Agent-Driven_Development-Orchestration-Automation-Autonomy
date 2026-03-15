# Story: Identity and Session Layer

## Story ID
STORY-APMS-001.10

## Status
Done

## Objective
Add user/session authentication for UI operators with role mapping and account workspace scoping, while preserving API key access for automation.

## Acceptance Criteria
- [x] Login/session flow implemented for UI access
- [x] User roles mapped to control plane permissions
- [x] Workspace/account scoping enforced per user session
- [x] Session lifecycle events logged in audit trail

## Implementation Notes (2026-02-22)
- Added SQLite-backed session store (`auth_sessions`) in `tools/Publish.py`.
- Added session endpoints in `tools/ControlPlaneApi.py`:
  - `POST /auth/session/create`
  - `GET /auth/session/me`
  - `POST /auth/session/revoke`
- Enforced account-scope inheritance for session identities issued from scoped API keys.
- Added UI support for session token creation and usage in `tools/ControlPlaneUI.html`.
- Extended smoke suite to validate session create/me/revoke and revoked-session denial.
