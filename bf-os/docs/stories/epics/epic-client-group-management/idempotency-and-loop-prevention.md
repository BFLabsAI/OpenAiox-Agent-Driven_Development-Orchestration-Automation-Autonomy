# Idempotency and Loop Prevention

## Objectives
- Never process the same inbound event twice.
- Never create self-triggered automation loops.

## Loop Prevention (Mandatory)
Webhook config must include:
- `excludeMessages: ["wasSentByApi"]`

Rationale:
- System-originated API sends must not re-enter inbound demand pipeline.

## Idempotency Key Strategy
### Inbound Webhook Events
`dedup_key = "uazapi:{event}:{instance}:{primary_id}"`

Where `primary_id` resolution order:
1. `data.messageid`
2. `data.id`
3. hash(`event + instance + canonicalized(data)`) as fallback

### Outbound Sends
`dispatch_key = "task:{task_id}:event:{task_event_id}:channel:whatsapp"`

Store one row per dispatch attempt with unique constraint on `dispatch_key` for final sent state.

## Persistence Requirements
- `webhook_events` table with unique index on `dedup_key`
- `outbound_dispatch` table with unique index on `dispatch_key`
- raw payload immutable after insert

## Processing Behavior
- Duplicate inbound (`dedup_key` exists):
  - return `200` quickly
  - no business side effects
- Duplicate outbound (`dispatch_key` already success):
  - skip API call
  - log `dispatch_skipped_duplicate`

## Retry Interaction
Retries must not generate new idempotency keys.
- same `dedup_key` / `dispatch_key` reused across retry attempts

## Verification Checks
- Automated test: repeated identical webhook payload only creates one task
- Automated test: repeated send command only dispatches once
