# Story: Security, QA, and Rollout

## Story ID
STORY-APMS-001.8

## Status
Done

## Objective
Ship APMS safely with permission controls, QA evidence, and phased rollout.

## Acceptance Criteria
- [x] Role model and action policies enforced
- [x] QA runbook and acceptance evidence complete
- [x] Rollout plan defines pilot cohort and rollback steps
- [x] Post-launch monitoring and incident playbook documented

## Implementation Notes (2026-02-22)
- Added RBAC + API key enforcement in `tools/ControlPlaneApi.py`:
  - `viewer`, `operator`, `admin` roles
  - Endpoint-level write role policy
  - Auth-required POST guard (`CONTROL_PLANE_REQUIRE_AUTH=true` by default)
  - Key-derived role model in auth mode (`CONTROL_PLANE_ADMIN_KEY`, `CONTROL_PLANE_OPERATOR_KEY`)
  - `GET /policy` endpoint for runtime policy inspection
- Updated `tools/ControlPlaneUI.html` to send API key and role headers.
- Added release smoke suite `tools/qa_release_smoke.sh` covering auth/RBAC/report checks.
- Added QA and rollout artifacts:
  - `QA_RUNBOOK.md`
  - `ROLLOUT_PLAN.md`
  - `INCIDENT_PLAYBOOK.md`
- Added release evidence report:
  - `RELEASE_READINESS_REPORT.md`
- Added ops deployment tooling and templates:
  - managed run scripts (`start_control_plane.sh`, `stop_control_plane.sh`, `control_plane_healthcheck.sh`)
  - key rotation script (`rotate_control_plane_key.sh`)
  - launchd templates + renderer (`tools/launchd/*.plist.template`, `install_launchd_templates.sh`)
  - deployment runbook (`OPS_DEPLOYMENT.md`)
