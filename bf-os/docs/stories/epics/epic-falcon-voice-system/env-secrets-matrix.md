# Falcon Voice Environment and Secrets Matrix

## Scope
- Task coverage: `T23`
- Policy: least privilege, explicit ownership, rotation with auditable evidence

## Runtime Environment and Secret Matrix

| Variable | Required | Environments | Secret | Source of Truth | Validation Command | Rotation SLA | Owner |
|---|---|---|---|---|---|---|---|
| `FALCON_ENV` | Yes | dev/staging/prod | No | `/etc/falcon/falcon.env` | `grep '^FALCON_ENV=' /etc/falcon/falcon.env` | N/A | Platform Ops |
| `FALCON_CLOUD_CONSENT` | Yes | staging/prod | No | `/etc/falcon/falcon.env` | `grep '^FALCON_CLOUD_CONSENT=' /etc/falcon/falcon.env` | N/A | Platform Ops |
| `GOOGLE_APPLICATION_CREDENTIALS` | Yes | staging/prod | Yes | Secret manager mounted file path | `test -f "$GOOGLE_APPLICATION_CREDENTIALS"` | 90 days | Platform Ops |
| `GOOGLE_CLOUD_PROJECT` | Yes | staging/prod | No | `/etc/falcon/falcon.env` | `grep '^GOOGLE_CLOUD_PROJECT=' /etc/falcon/falcon.env` | N/A | Platform Ops |
| `FALCON_STT_PROVIDER` | Yes | all | No | `/etc/falcon/falcon.env` | `grep '^FALCON_STT_PROVIDER=' /etc/falcon/falcon.env` | N/A | Voice Team |
| `FALCON_TTS_PROVIDER` | Yes | all | No | `/etc/falcon/falcon.env` | `grep '^FALCON_TTS_PROVIDER=' /etc/falcon/falcon.env` | N/A | Voice Team |
| `FALCON_CLAUDE_API_KEY` | Conditional (provider=claude) | prod | Yes | Secret manager key | `test -n "$FALCON_CLAUDE_API_KEY"` | 60 days | AI Platform |
| `FALCON_CODEX_API_KEY` | Conditional (provider=codex) | prod | Yes | Secret manager key | `test -n "$FALCON_CODEX_API_KEY"` | 60 days | AI Platform |
| `FALCON_MEMORY_ENABLED` | Yes | all | No | `/etc/falcon/falcon.env` | `grep '^FALCON_MEMORY_ENABLED=' /etc/falcon/falcon.env` | N/A | Voice Team |
| `FALCON_MEMORY_PATH` | Conditional (`FALCON_MEMORY_ENABLED=true`) | all | No | `/etc/falcon/falcon.env` | `grep '^FALCON_MEMORY_PATH=' /etc/falcon/falcon.env` | N/A | Voice Team |
| `FALCON_LOG_LEVEL` | Yes | all | No | `/etc/falcon/falcon.env` | `grep '^FALCON_LOG_LEVEL=' /etc/falcon/falcon.env` | N/A | Platform Ops |
| `FALCON_HEALTH_PORT` | Yes | staging/prod | No | `/etc/falcon/falcon.env` | `grep '^FALCON_HEALTH_PORT=' /etc/falcon/falcon.env` | N/A | Platform Ops |

## Baseline Files and Permissions
- Runtime env file: `/etc/falcon/falcon.env` (mode `0640`, owner `root:falcon`).
- Credentials directory: `/etc/falcon/credentials/` (mode `0750`, owner `root:falcon`).
- JSON key files: mode `0600`, owner `root:falcon`.

Verification commands:

```bash
sudo stat -c '%a %U:%G %n' /etc/falcon/falcon.env
sudo stat -c '%a %U:%G %n' /etc/falcon/credentials
sudo find /etc/falcon/credentials -maxdepth 1 -type f -name '*.json' -exec stat -c '%a %U:%G %n' {} \;
```

## Secret Storage Rules
1. Production secrets live only in approved secret manager or runtime-injected encrypted store.
2. Secrets are never committed, printed in CI logs, or included in release notes.
3. Staging and production use separate credentials and separate IAM principals.
4. Access must be role-based and auditable.

## Rotation Procedure (standard)

```bash
set -euo pipefail

# 1) Create new credential/key in provider console.
# 2) Update secret manager entry (keep old key active temporarily).
# 3) Refresh runtime env/secret mount.
# 4) Restart service.
sudo systemctl restart falcon-voice

# 5) Validate runtime.
node /opt/falcon/current/bin/falcon.js status
node /opt/falcon/current/bin/falcon.js test-tts --text "secret rotation verification"

# 6) Revoke old key only after successful checks.
```

Rotation completion criteria:
- New secret active and validated.
- Old secret revoked.
- Rotation evidence logged with operator + timestamp + ticket.

## Emergency Rotation (compromise suspected)
1. Disable compromised key immediately.
2. Generate replacement key.
3. Update secret manager and service environment.
4. Restart service and run smoke checks.
5. Review logs from compromise window.
6. Create incident record and remediation plan.

## Quarterly Compliance Checklist
- [ ] Access review completed for all Falcon secrets.
- [ ] Rotation SLA compliance report generated.
- [ ] Secret scanning in CI verified enabled.
- [ ] Least-privilege IAM policy review completed.
