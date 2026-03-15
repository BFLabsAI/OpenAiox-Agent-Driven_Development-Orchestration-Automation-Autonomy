# Story: Audit Log Export

## Story ID
STORY-APMS-001.17

## Status
Done

## Objective
Enable easy audit evidence extraction through API export formats for action logs.

## Acceptance Criteria
- [x] CSV export endpoint for action logs implemented
- [x] Limit parameter supported and bounded
- [x] Endpoint documented and validated

## Implementation Notes (2026-02-22)
- Added `GET /logs/actions/export?limit=...` in `tools/ControlPlaneApi.py`.
- Added CSV export button in `tools/ControlPlaneUI.html`.
- Added docs and smoke validation for export endpoint.
