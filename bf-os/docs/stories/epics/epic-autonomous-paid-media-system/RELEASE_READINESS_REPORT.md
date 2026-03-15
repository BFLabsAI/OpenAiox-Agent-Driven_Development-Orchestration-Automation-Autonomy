# APMS Release Readiness Report

Date: 2026-02-22  
Story: `STORY-APMS-001.8`  
Environment: local (`127.0.0.1`, sqlite)

## Summary
Release candidate is **ready for controlled pilot rollout** with auth/RBAC enabled and smoke suite passing.

## Evidence
1. Syntax validation passed:
   - `uv run python -m py_compile ... ControlPlaneApi.py ReportAutomation.py Publish.py`
2. Security + functional smoke suite passed:
   - `./BF-OS/.agents/skills/metaads/tools/qa_release_smoke.sh`
   - Checks passed:
     - unauthorized POST blocked (`401`)
     - role policy enforced (`403` on admin-only paths for operator/viewer)
     - operator-safe report generation works
     - operator/admin command boundaries enforced
3. Report artifacts generated:
   - `Analytics/meta-ads/reports/meta-report-...-1d-...md`
   - `Analytics/meta-ads/reports/meta-report-...-7d-...md`
4. Managed lifecycle validated:
   - `start_control_plane.sh` -> `/health` ready
   - `control_plane_healthcheck.sh` pass
   - `stop_control_plane.sh` clean shutdown
5. Deployment assets created:
   - launchd templates for API + daily/weekly jobs
   - key rotation utility with `.env` backup
   - ops deployment runbook

## Controls Verified
- `CONTROL_PLANE_REQUIRE_AUTH=true` default enforced.
- API key required for all POST routes.
- Role is derived from API key when auth is enabled (not from client header).
- Endpoint-level role policy:
  - `operator`: sync/report/creative-review flows
  - `admin`: campaign pause/resume + creative approve/reject

## Residual Risks
- No persistent user identity store yet; role is key-based (admin/operator key classes).
- Pilot should keep admin key access restricted to a small owner group.

## Go/No-Go
**Go (Pilot)** with:
- single pilot account
- API key rotation policy defined
- incident playbook on-call owner assigned
