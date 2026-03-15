# Security and Secrets

## Auth Model
- Instance operations use `token` (header).
- Administrative operations use `admintoken`.
- Application runtime should avoid using `admintoken` except controlled setup/maintenance jobs.

## Secret Storage
- Store tokens only in secret manager or encrypted env storage.
- Never commit tokens to repo, docs, logs, or test fixtures.
- Mask token values in observability output.
- Includes Discord bot tokens and Discord webhook tokens when used.

## Access Boundaries
- `webhook-ingest` service: no admin token access.
- `ops-admin` service/job: admin token allowed for instance lifecycle operations.
- Principle of least privilege by service role.
- `discord-dispatch` service: only Discord credentials and minimum guild/channel scope needed for delegation.

## Rotation Policy
- Rotate `token` on schedule or incident.
- Rotate `admintoken` on stricter schedule.
- Support dual-token transition window where possible.

## Audit Requirements
Log security-relevant events:
- token rotation
- auth failures
- admin operations on instance lifecycle
- manual replay/dead-letter interventions
- Discord permission failures and role hierarchy denials

## Data Protection
- Persist only required message fields for operations and traceability.
- Mark sensitive fields and restrict query access by role.
- Ensure backups and retention respect policy and legal constraints.

## Transport and Endpoint Security
- Webhook endpoint served over HTTPS only.
- Restrict inbound source where feasible (IP allowlist/WAF/rate limit).
- Validate request shape and enforce payload size limits.
- If Discord webhooks are used, treat webhook URL/token as secret and avoid exposure in client-side logs.
