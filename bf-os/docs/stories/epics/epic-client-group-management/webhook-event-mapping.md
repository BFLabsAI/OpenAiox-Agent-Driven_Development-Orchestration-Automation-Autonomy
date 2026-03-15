# Webhook Event Mapping

## Purpose
Define deterministic mapping from Uazapi webhook payloads to internal domain events.

## Source Shape
Uazapi webhook event has top-level:
- `event`
- `instance`
- `data` (variable shape)

`data` is non-strict and may vary by event type.

## Mapping Rules
### 1) Message Received
Input:
- `event = messages`
- `data.fromMe = false`

Output internal event:
- `type = message_received`
- `aggregate = conversation`
- payload:
  - `message_id <- data.messageid || data.id`
  - `chat_id <- data.chatid || data.chatId || data.key.remoteJid`
  - `sender_id <- data.sender || data.from`
  - `sender_name <- data.senderName || data.pushName`
  - `text <- data.text || data.body || data.message?.conversation`
  - `is_group <- chat_id endsWith '@g.us'`

### 2) Message Sent By API (ignored for demand creation)
Input:
- `event = messages`
- `data.fromMe = true` or excluded via webhook filter

Output:
- `type = message_sent_by_system`
- Not eligible for task creation.

### 3) Message Status Update
Input:
- `event = messages_update`

Output:
- `type = message_delivery_updated`
- payload:
  - `message_id`
  - `status`
  - `timestamp`

### 4) Connection Update
Input:
- `event = connection`

Output:
- `type = gateway_connection_changed`
- payload:
  - `instance_id`
  - `status` (`connected|connecting|disconnected`)

### 5) Group Update
Input:
- `event = groups`

Output:
- `type = group_metadata_changed`
- payload minimal:
  - `group_jid`
  - `subject/name`
  - `participants_count`

### 6) Chat/Lead Update
Input:
- `event = chats` or `event = leads`

Output:
- `type = chat_metadata_changed`
- payload:
  - `chat_id`
  - `lead_status`
  - changed fields snapshot

## Routing to Domain Workflow
- `message_received` (group + external sender): route to triage workflow
- `message_delivery_updated`: audit/log only
- `gateway_connection_changed`: ops alert pipeline
- other mapped types: metadata update pipeline

## Required Unknown Handling
If payload does not satisfy minimal fields:
- Persist raw event with `parse_status=failed`
- Emit `webhook_parse_failed`
- No task creation side effects

## Example Internal Envelope
```json
{
  "id": "evt_01...",
  "source": "uazapi",
  "type": "message_received",
  "instance_id": "inst_abc",
  "dedup_key": "uazapi:messages:inst_abc:3EB...",
  "occurred_at": "2026-02-22T12:00:00Z",
  "payload": {
    "chat_id": "1203...@g.us",
    "message_id": "3EB...",
    "sender_id": "55119...@s.whatsapp.net",
    "text": "preciso de ajuste no funil",
    "is_group": true
  },
  "raw": {}
}
```
