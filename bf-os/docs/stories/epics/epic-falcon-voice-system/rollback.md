# Falcon Voice Rollback Playbook

## Scope
- Task coverage: `T26`
- Trigger: failed deploy, severe regression, critical alert, or operator decision
- MTTR objective: service recovered in `<= 15 minutes`

## Rollback Triggers (any one)
1. `falcon-voice` fails to reach active state after 2 restart attempts.
2. `NRestarts >= 3` within 10 minutes.
3. Readiness failure sustained for 3 consecutive probe intervals.
4. STT or TTS error ratio `>= 10%` for 15 minutes.
5. Provider bridge error ratio `>= 20%` for 10 minutes.
6. P95 TTS latency `> 1500ms` for 15 minutes.

## Prerequisites
```bash
export RELEASE_ROOT="/opt/falcon"
export CURRENT_LINK="${RELEASE_ROOT}/current"
export PREVIOUS_LINK="${RELEASE_ROOT}/previous"
export INCIDENT_ID="INC-$(date +%Y%m%d-%H%M%S)"
```

Confirm before action:
- `readlink "$PREVIOUS_LINK"` returns a valid last-known-good release path.
- Previous artifact checksum exists.
- `/etc/falcon/falcon.env` backup exists for last-known-good.

## Atomic Rollback Procedure
```bash
set -euo pipefail

echo "[$(date -Iseconds)] ${INCIDENT_ID}: rollback start"

# 1) Stop bad release
sudo systemctl stop falcon-voice

# 2) Repoint current symlink to previous known good
sudo ln -sfn "$(readlink "$PREVIOUS_LINK")" "$CURRENT_LINK"

# 3) Restore env snapshot (if changed by release)
# Expected snapshot naming: /etc/falcon/falcon.env.<release-id>.bak
# Example:
# sudo cp /etc/falcon/falcon.env.falcon-1.0.0-20260222-120000.bak /etc/falcon/falcon.env

# 4) Start service
sudo systemctl daemon-reload
sudo systemctl start falcon-voice

# 5) Assert active state
sudo systemctl is-active --quiet falcon-voice
sudo systemctl show falcon-voice -p NRestarts

# 6) Functional smoke after rollback
node "${CURRENT_LINK}/bin/falcon.js" status
node "${CURRENT_LINK}/bin/falcon.js" test-stt --duration 3
node "${CURRENT_LINK}/bin/falcon.js" test-tts --text "Falcon rollback verification"

echo "[$(date -Iseconds)] ${INCIDENT_ID}: rollback complete"
```

## Rollback Success Criteria
- Service is `active` under supervisor.
- Restart count remains `< 3` over first 10 minutes.
- No active critical alerts after 15 minutes.
- STT/TTS/provider smoke checks pass.
- Impacting metrics return to within 10% of pre-release baseline.

## Rehearsal Script (run each release cycle)
Use this in staging before production release:

```bash
#!/usr/bin/env bash
set -euo pipefail

export RELEASE_ROOT="/opt/falcon"
export CURRENT_LINK="${RELEASE_ROOT}/current"
export PREVIOUS_LINK="${RELEASE_ROOT}/previous"
export REHEARSAL_ID="RB-$(date +%Y%m%d-%H%M%S)"

START_TS="$(date +%s)"

echo "${REHEARSAL_ID}: forcing controlled failure"
sudo systemctl stop falcon-voice

echo "${REHEARSAL_ID}: executing rollback"
sudo ln -sfn "$(readlink "$PREVIOUS_LINK")" "$CURRENT_LINK"
sudo systemctl start falcon-voice
sudo systemctl is-active --quiet falcon-voice

node "${CURRENT_LINK}/bin/falcon.js" status >/tmp/${REHEARSAL_ID}.status.log
node "${CURRENT_LINK}/bin/falcon.js" test-tts --text "rollback rehearsal" >/tmp/${REHEARSAL_ID}.tts.log

END_TS="$(date +%s)"
MTTR="$((END_TS - START_TS))"
echo "${REHEARSAL_ID}: mttr_seconds=${MTTR}"

if [ "$MTTR" -gt 900 ]; then
  echo "${REHEARSAL_ID}: FAILED (MTTR > 15m)" >&2
  exit 1
fi

echo "${REHEARSAL_ID}: PASSED"
```

## Rehearsal Checklist
- [ ] Rehearsal executed on staging within 7 days of production release.
- [ ] Measured MTTR is `<= 900s`.
- [ ] Artifact retrieval time measured and documented.
- [ ] Env restore path tested.
- [ ] Smoke checks pass post-rollback.
- [ ] Evidence stored under `evidence/<release-id>/rollback-rehearsal/`.

## Incident Communication Template
```text
Status: Rolling back Falcon Voice <release-version> (Incident <incident-id>)
Impact: <affected users/systems>
Reason: <trigger/metric threshold>
ETA: <time to service restore>
Next update: <timestamp>
```

## Mandatory Post-Rollback Actions
1. Freeze further production deploys for this release.
2. Assign root-cause owner and due date.
3. Link timeline, logs, and metric snapshots to incident record.
4. Require successful rehearsal + forward-fix validation before next attempt.
