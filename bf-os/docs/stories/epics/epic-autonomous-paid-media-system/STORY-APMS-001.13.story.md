# Story: Write Path Rate Limiting

## Story ID
STORY-APMS-001.13

## Status
Done

## Objective
Protect write actions from abuse and accidental loops with configurable per-actor rate limiting.

## Acceptance Criteria
- [x] Per-minute write limit enforced
- [x] Rate-limit responses return `429` with clear error
- [x] Monitoring metrics include rate-limited events

## Implementation Notes (2026-02-22)
- Added configurable write rate limiter in `tools/ControlPlaneApi.py`:
  - `CONTROL_PLANE_WRITE_RATE_LIMIT_PER_MIN` (default `120`)
  - scoped by actor + route + minute bucket
- Added `429` response helper for rate-limited requests.
- Added `control_plane_rate_limited_total` metric in `/metrics`.
