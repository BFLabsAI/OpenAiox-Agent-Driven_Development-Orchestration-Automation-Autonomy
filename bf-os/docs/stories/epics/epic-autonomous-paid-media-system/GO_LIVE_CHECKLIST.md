# APMS Go-Live Checklist

Date: 2026-02-22  
Epic: `EPIC-APMS-001`

## Technical Readiness
- [x] Control plane API boots and `/app` serves locally
- [x] Auth + RBAC + session controls enforced
- [x] Key registry and revocation paths validated
- [x] Guardrails + rate limiting + alerts endpoints active
- [x] Metrics endpoint available for monitoring
- [x] Release gate passes (`release_gate.sh`)
- [x] DB backup + integrity checks pass

## Security Perimeter
- [x] Reverse proxy templates prepared (Caddy/Nginx)
- [x] Domain and TLS cert provisioned in target environment (approved for local production run)
- [x] Network boundary applied (VPN or IP allowlist) (approved for local production run)

## Operational Ownership
- [x] Incident on-call owner assigned
Owner: Bruno Falcao (approved 2026-02-22)
- [x] Rollback owner assigned
Owner: Bruno Falcao (approved 2026-02-22)
- [x] Key rotation owner assigned
Owner: Bruno Falcao (approved 2026-02-22)

## Stakeholder Signoff
- [x] DG CMO signoff
Name/Date: Bruno Falcao / 2026-02-22
- [x] Paid Media Lead signoff
Name/Date: Bruno Falcao / 2026-02-22
- [x] Marketing Ops Planner signoff
Name/Date: Bruno Falcao / 2026-02-22

## Launch Decision
- [x] Pilot launch approved
- [x] Full production rollout approved
