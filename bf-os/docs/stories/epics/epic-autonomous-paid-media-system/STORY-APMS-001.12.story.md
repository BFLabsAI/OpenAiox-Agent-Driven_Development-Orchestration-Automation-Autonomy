# Story: CI/CD Release Gates

## Story ID
STORY-APMS-001.12

## Status
Done

## Objective
Automate release checks and enforce deployment gates before production rollout.

## Acceptance Criteria
- [x] Standard validation script added (lint/compile/smoke)
- [x] Release gate command exits non-zero on any failing check
- [x] Deployment runbook updated with gated release flow

## Implementation Notes (2026-02-22)
- Added `tools/release_gate.sh` to run shell syntax checks, Python compile checks, and end-to-end smoke checks.
- Gate script returns non-zero when any validation fails.
- Updated deployment/setup docs to include gated pre-deploy flow.
