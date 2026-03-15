# Discord Integration Contract (Rube MCP)

## Purpose
Define the exact Discord integration mode and operational contract for internal task delegation and status synchronization.

## Integration Mode
Primary integration uses Rube MCP with Composio Discord toolkits:
- `discordbot` for bot automation (preferred)
- `discord` for user-context operations only when bot flow is unavailable

## Prerequisites
1. `RUBE_SEARCH_TOOLS` available and called first in each execution session
2. Active connection via `RUBE_MANAGE_CONNECTIONS`
3. Toolkit set to `discordbot` for automation tasks
4. Connection status must be `ACTIVE` before dispatch operations

## Tooling Sequence (MVP)
1. `DISCORD_LIST_MY_GUILDS` -> resolve guild
2. `DISCORDBOT_LIST_GUILD_CHANNELS` -> resolve target channel
3. `DISCORDBOT_CREATE_MESSAGE` -> post delegation card
4. Optional updates:
   - `DISCORDBOT_UPDATE_MESSAGE` (only for messages sent by same bot)
   - `DISCORDBOT_GET_GUILD_MEMBER` / `DISCORDBOT_UPDATE_GUILD_MEMBER`

## Entity IDs
Discord uses snowflake IDs as strings for:
- `guild_id`
- `channel_id`
- `message_id`
- `user_id`
- `role_id`

All IDs must be stored as strings in DB and APIs.

## Delegation Message Contract
Required fields in message body:
- `task_id`
- `client_name`
- `request_summary`
- `priority`
- `due_at`
- `expected_action` (`confirm`, `need_info`, `deadline_set`, `done`)

Optional structured metadata:
- `trace_id`
- `task_event_id`
- `owner_id`

## Permission Requirements
Bot/service account must have:
- `SEND_MESSAGES`
- `VIEW_CHANNEL`
- `READ_MESSAGE_HISTORY` (for correlation/review flows)
- `MANAGE_MESSAGES` (only if reaction cleanup/edit flows are used)
- `MANAGE_ROLES` (only if role assignment is used)

Role hierarchy constraint:
- Bot cannot assign/manage roles above its highest role.

## Rate Limit and Reliability Rules
- Respect Discord per-route rate limiting.
- On 429, use `Retry-After` as source of truth.
- Retry transient failures with exponential backoff + jitter.

## Non-Retry Errors
Do not retry blindly on:
- permission errors
- invalid channel/message IDs
- message edit attempts for non-bot-authored messages

## Security
- Do not persist raw Discord tokens in docs/logs.
- Treat webhook tokens (if used) as secrets.
- Limit guild/channel access to required operational scope.

## Operational Notes
- Keep Discord ingestion and WhatsApp ingestion decoupled via internal event bus/queue.
- Use deterministic mapping from Discord replies to task events.
