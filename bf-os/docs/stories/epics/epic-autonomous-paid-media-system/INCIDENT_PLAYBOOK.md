# APMS Incident Playbook

## Severity Levels
- Sev 1: unsafe write action executed without authorization.
- Sev 2: write path unavailable for all users.
- Sev 3: reporting/sync degraded, no unsafe impact.

## Detection Signals
- Repeated `401`/`403` spikes from write endpoints.
- Unexpected campaign status changes in action logs.
- Missing scheduled report artifacts.

## First 15 Minutes
1. Contain:
   - Stop API process.
   - Rotate `CONTROL_PLANE_API_KEY`.
2. Triage:
   - Check `/logs/actions?limit=200`.
   - Correlate impacted account/campaign IDs.
3. Decide:
   - If unsafe campaign state changed, pause impacted campaigns via direct API/script.

## Recovery Steps
1. Validate auth policy:
```bash
curl -sf http://127.0.0.1:8787/policy | jq
```
2. Re-run release smoke:
```bash
set -a; source .env; set +a
./BF-OS/.agents/skills/metaads/tools/qa_release_smoke.sh
```
3. Resume in read-only mode first, then phased write re-enable.

## Post-Incident Review
- Timeline with UTC timestamps.
- Root cause and control gaps.
- Action items with owner and deadline.
