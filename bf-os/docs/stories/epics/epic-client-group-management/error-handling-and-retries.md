# Error Handling and Retries

## Failure Classes
1. Gateway auth errors (`401`, invalid token)
2. Rate limits (`429`)
3. Transient server/network errors (`5xx`, timeout)
4. Validation/mapping errors (malformed payload)
5. Downstream dependency failures (DB/queue/Discord)

## Retry Policy
### Outbound WhatsApp Sends
- Retry on: `429`, `5xx`, timeout
- Do not retry on: `400`, `401`, `403`, payload validation failures
- Backoff: exponential with jitter
  - attempts: 4
  - base delay: 2s
  - max delay: 60s

### Outbound Discord Sends
- Retry on: `429`, `5xx`, timeout, transient transport failures
- Rate-limit handling: always respect returned `Retry-After`
- Do not retry on:
  - permission denied / missing bot permission
  - role hierarchy violations
  - invalid channel/message/user IDs
  - attempts to edit messages not authored by the bot identity
- Backoff: exponential with jitter
  - attempts: 4
  - base delay: 2s
  - max delay: 60s

### Inbound Webhook Processing
- Acknowledge fast after persistence.
- Heavy processing async via queue/worker.
- If async processing fails, retry worker with capped attempts and dead-letter.

## Dead-Letter Rules
Move to dead-letter when:
- max retries exhausted
- non-recoverable mapping errors
- missing mandatory IDs after fallback extraction

Dead-letter record must include:
- original payload
- error category
- stack/message
- retry history
- next action recommendation

## Operational Alerts
Trigger alerts when:
- spike in `429`
- webhook parse failure rate > threshold
- dead-letter count > threshold
- instance status != connected for sustained period

## Recovery Procedures
1. Token issue (`401`): rotate secret + verify with status endpoint.
2. Rate limit (`429`): reduce throughput, increase queue delay, resume gradually.
3. Instance disconnected: run reconnect workflow and monitor status until connected.
4. Payload drift: capture sample, update mapping contract, deploy parser fix.
5. Discord permission/hierarchy error: update bot role placement/permissions, re-validate with a canary post.
