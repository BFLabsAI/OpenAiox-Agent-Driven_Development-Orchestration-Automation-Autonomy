# Story: Operational Alerts Endpoint

## Story ID
STORY-APMS-001.16

## Status
Done

## Objective
Provide a single endpoint with actionable health alerts derived from runtime metrics and recent action logs.

## Acceptance Criteria
- [x] `/alerts/health` endpoint implemented
- [x] Includes auth/rate-limit/guardrail pressure signals
- [x] Includes recent failed actions from action logs

## Implementation Notes (2026-02-22)
- Added aggregated alerts endpoint `GET /alerts/health` in `tools/ControlPlaneApi.py`.
- Added configurable thresholds for auth/rate-limit/guardrail pressure signals.
- Added recent action failure extraction from `action_logs` for triage payloads.
