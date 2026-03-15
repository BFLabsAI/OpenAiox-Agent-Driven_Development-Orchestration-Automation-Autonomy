# WhatsApp Integration Contract (Uazapi)

## Purpose
Define the exact Uazapi surface used by the Client Group Management system and the normalized contract expected by internal services.

## Base and Auth
- Base URL: `https://{subdomain}.uazapi.com`
- Instance auth header: `token`
- Admin auth header: `admintoken` (only for instance provisioning/administrative operations)

## MVP Endpoint Scope
### Inbound / Eventing
- `POST /webhook` (configure instance webhook)
- `GET /webhook` (validate current webhook config)
- `GET /sse` (optional dev fallback stream)

### Messaging
- `POST /send/text` (client updates)
- `POST /message/find` (trace outbound/inbound by track fields)

### Chat/Group Resolution
- `GET /group/list` (group catalog + group JIDs)
- `POST /chat/find` (chat lookup/filter)
- `POST /chat/details` (full chat metadata when needed)

### Instance Health
- `GET /instance/status` (connectivity checks)
- `POST /instance/connect` (manual recovery flow)

## Outbound Message Contract
When sending client updates, the service must set:
- `number`: WhatsApp chat JID or international number
- `text`: rendered message text
- `track_source`: `cgm`
- `track_id`: internal deterministic id (`task:{task_id}:event:{task_event_id}`)

Recommended optional fields:
- `readchat=false`
- `readmessages=false`
- `async=true` for non-critical async notifications

## Normalized Internal Types
### UazapiInboundEvent
- `gateway`: `uazapi`
- `instance_id`: string
- `event_type`: enum (`messages`, `messages_update`, `connection`, `groups`, `chats`, `leads`, others ignored)
- `received_at`: ISO timestamp
- `raw`: JSON (immutable)
- `dedup_key`: string (see idempotency doc)

### NormalizedMessage
- `message_id`: string
- `chat_id`: string
- `is_group`: boolean
- `from_me`: boolean
- `sender_id`: string
- `sender_name`: string|null
- `message_type`: string
- `text`: string|null
- `timestamp`: epoch/ISO
- `track_source`: string|null
- `track_id`: string|null

### OutboundDispatchResult
- `status`: `success|failed|queued`
- `gateway_message_id`: string|null
- `http_status`: integer
- `error_code`: string|null
- `error_message`: string|null

## Non-Goals for MVP
- Native Uazapi chatbot/agent endpoints (`/agent/*`, `/trigger/*`, `/knowledge/*`)
- Campaign sender endpoints (`/sender/*`)
- Voice/call endpoints

## Configuration Checklist
- Webhook URL configured and reachable
- Webhook events include at least: `messages`, `messages_update`, `connection`, `groups`, `chats`
- `excludeMessages` includes `wasSentByApi`
- Dedicated instance token stored in secret manager
