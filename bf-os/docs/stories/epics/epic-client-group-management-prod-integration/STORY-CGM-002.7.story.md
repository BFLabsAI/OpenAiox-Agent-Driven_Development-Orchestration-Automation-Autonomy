# Story: Contract and E2E Integration Tests Against Staging Gateway

## Story ID
STORY-CGM-002.7

## Epic
EPIC-CGM-002

## Status
Draft

## Scope
- Build automated contract tests for Uazapi endpoints in use
- Build end-to-end flows on staging instance
- Publish reproducible test evidence for release gate

## Acceptance Criteria
1. Contract tests validate request/response shape for integrated Uazapi endpoints.
2. E2E tests cover inbound -> task -> dispatch -> status update roundtrip.
3. Chaos cases cover 429, auth errors, and disconnected instance states.
4. Test report artifacts are generated and linked in release checklist.
5. Gate decision is blocked on any critical contract regression.
