# Story: Metrics and Monitoring Surface

## Story ID
STORY-APMS-001.11

## Status
Done

## Objective
Expose operational metrics for control plane health, auth failures, action outcomes, and report/sync activity to support production monitoring.

## Acceptance Criteria
- [x] `/metrics` endpoint exposed for scraping/diagnostics
- [x] Request counters by status code tracked
- [x] Auth/forbidden failure counters tracked
- [x] Runbook references monitoring endpoint and checks

## Implementation Notes (2026-02-22)
- Added Prometheus-style `GET /metrics` endpoint in `tools/ControlPlaneApi.py`.
- Added in-process counters for:
  - total requests
  - responses by status
  - unauthorized and forbidden auth events
  - requests by route
- Updated `control_plane_healthcheck.sh` to validate metrics exposure.
- Updated `qa_release_smoke.sh` to include `/metrics` assertion.
