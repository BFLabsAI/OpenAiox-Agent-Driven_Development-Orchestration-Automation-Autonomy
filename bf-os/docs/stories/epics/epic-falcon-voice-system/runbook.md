# Falcon Voice Production Runbook

## Scope
- Task coverage: `T21`, `T25`
- System: `BF-OS/apps/falcon-voice`
- Audience: release engineer, on-call operator

## Release Inputs
Set these before running any step:

```bash
export RELEASE_VERSION="1.0.0"
export RELEASE_SHA="<git-sha>"
export RELEASE_PLATFORM="linux-x64"   # darwin-arm64 | linux-x64 | windows-x64
export RELEASE_ID="falcon-${RELEASE_VERSION}-$(date +%Y%m%d-%H%M%S)"
export BUILD_NODE_VERSION="$(node -v)"
export RELEASE_ROOT="/opt/falcon"
export RELEASE_DIR="${RELEASE_ROOT}/releases/${RELEASE_VERSION}"
export CURRENT_LINK="${RELEASE_ROOT}/current"
export PREVIOUS_LINK="${RELEASE_ROOT}/previous"
```

## Preconditions (hard stop on failure)
1. `git rev-parse HEAD` equals `RELEASE_SHA`.
2. `npm --version` is `>=9` and `node --version` is `>=18`.
3. `release-gates.md` gates `A-E` are all PASS for this `RELEASE_ID`.
4. Required env and secrets are present per `env-secrets-matrix.md`.
5. Alerting routes are active and tested per `monitoring-alerting-plan.md`.
6. Last-known-good artifact and checksum are retrievable in under 3 minutes.

## T21 Deterministic Packaging Pipeline
Run from repository root:

```bash
set -euo pipefail

cd BF-OS/apps/falcon-voice

# 1) Pin exact source and clean workspace for deterministic output
[ "$(git rev-parse HEAD)" = "$RELEASE_SHA" ]
git status --porcelain

# 2) Install locked deps and lint/test gate
npm ci
npm run lint
npm test

# 3) Produce package artifact
ARTIFACT_RAW="$(npm pack --silent | tail -n1)"
ARTIFACT="falcon-voice-${RELEASE_VERSION}-${RELEASE_PLATFORM}.tgz"
mv "$ARTIFACT_RAW" "$ARTIFACT"

# 4) Generate checksum + manifest
shasum -a 256 "$ARTIFACT" | tee "${ARTIFACT}.sha256"
cat > "${ARTIFACT}.manifest.json" <<MANIFEST
{
  "releaseId": "${RELEASE_ID}",
  "version": "${RELEASE_VERSION}",
  "gitSha": "${RELEASE_SHA}",
  "nodeVersion": "${BUILD_NODE_VERSION}",
  "platform": "${RELEASE_PLATFORM}",
  "artifact": "${ARTIFACT}",
  "checksumFile": "${ARTIFACT}.sha256"
}
MANIFEST
```

### Determinism Verification
Execute once in a fresh temp directory and compare checksums:

```bash
set -euo pipefail
TMP_DIR="$(mktemp -d)"
cp "${ARTIFACT}" "${ARTIFACT}.sha256" "$TMP_DIR/"

# Repack from same SHA
git clean -fdx
npm ci
REPACK_RAW="$(npm pack --silent | tail -n1)"
mv "$REPACK_RAW" "$TMP_DIR/repack.tgz"

ORIG_SUM="$(cut -d' ' -f1 "${ARTIFACT}.sha256")"
REPACK_SUM="$(shasum -a 256 "$TMP_DIR/repack.tgz" | cut -d' ' -f1)"
[ "$ORIG_SUM" = "$REPACK_SUM" ]
```

Release is blocked if checksums differ.

## T25 Production Deploy Procedure (systemd path)

### 1) Prepare Host
```bash
set -euo pipefail
sudo mkdir -p "${RELEASE_ROOT}/releases"
sudo mkdir -p /etc/falcon

# Save rollback pointers before any changes
if [ -L "$CURRENT_LINK" ]; then
  sudo ln -sfn "$(readlink "$CURRENT_LINK")" "$PREVIOUS_LINK"
fi
```

### 2) Install Artifact
```bash
set -euo pipefail
sudo mkdir -p "$RELEASE_DIR"
sudo tar -xzf "falcon-voice-${RELEASE_VERSION}-${RELEASE_PLATFORM}.tgz" -C "$RELEASE_DIR" --strip-components=1
sudo chown -R root:root "$RELEASE_DIR"

# Verify checksum before activation
shasum -a 256 "falcon-voice-${RELEASE_VERSION}-${RELEASE_PLATFORM}.tgz"
cat "falcon-voice-${RELEASE_VERSION}-${RELEASE_PLATFORM}.tgz.sha256"
```

### 3) Activate Release Atomically
```bash
set -euo pipefail
sudo systemctl stop falcon-voice
sudo ln -sfn "$RELEASE_DIR" "$CURRENT_LINK"
sudo systemctl daemon-reload
sudo systemctl start falcon-voice
```

### 4) Smoke Checks (must complete in <= 10 minutes)
```bash
set -euo pipefail
sudo systemctl is-active --quiet falcon-voice
sudo systemctl show falcon-voice -p NRestarts

# CLI contract checks
node "${CURRENT_LINK}/bin/falcon.js" status
node "${CURRENT_LINK}/bin/falcon.js" test-stt --duration 3
node "${CURRENT_LINK}/bin/falcon.js" test-tts --text "Falcon release smoke test"
```

Pass criteria:
- `systemctl is-active` returns success.
- `NRestarts <= 1` during first 10 minutes.
- `falcon status` reports credentials configured.
- `test-stt` produces at least one final transcript line.
- `test-tts` exits without error and plays audio.

### 5) Stabilization Window (15-30 minutes)
- Monitor alerts for crash loop, readiness, STT/TTS/provider failures.
- Block release completion if any critical alert fires.
- Capture metric snapshot at minute 15 and minute 30.

## Deployment Stop Conditions
Immediately halt rollout and execute `rollback.md` when any occurs:
1. Service not active after 2 restart attempts.
2. `NRestarts >= 3` in 10 minutes.
3. STT or TTS error ratio `>= 10%` for 15 minutes.
4. Provider error ratio `>= 20%` for 10 minutes.
5. PT-BR STT WER regression above release gate threshold.

## Release Record (required)
Store under `BF-OS/docs/stories/epics/epic-falcon-voice-system/evidence/${RELEASE_ID}/`:
1. Artifact, checksum, manifest.
2. Lint/test output.
3. Gate evidence links.
4. Smoke check transcript.
5. Stabilization snapshot.
6. Final go/no-go decision and operators.
