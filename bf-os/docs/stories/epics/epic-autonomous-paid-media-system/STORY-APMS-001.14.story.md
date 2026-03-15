# Story: Action Guardrails and Kill Switch

## Story ID
STORY-APMS-001.14

## Status
Done

## Objective
Add runtime guardrails to prevent unsafe campaign operations via account allowlists and explicit kill-switch controls.

## Acceptance Criteria
- [x] Guardrail policy endpoint exposed
- [x] Account allowlist enforced for write operations
- [x] Resume actions blocked by configurable kill switch
- [x] Guardrail blocks visible in metrics and smoke checks

## Implementation Notes (2026-02-22)
- Added guardrail policy resolver in `tools/ControlPlaneApi.py`.
- Added `GET /guardrails` endpoint with effective runtime policy.
- Enforced allowlist and resume blocking on write routes.
- Added `control_plane_guardrail_block_total` metric to `/metrics`.
- Extended `qa_release_smoke.sh` to validate allowlist-denied behavior.
