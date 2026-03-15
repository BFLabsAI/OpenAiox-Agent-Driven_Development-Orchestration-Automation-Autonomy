# OpenAIOX Story Bindings

This file defines how OpenClaw channels/sessions map to BF-OS / AIOX stories.

BF-OS stories live under: `./bf-os/docs/stories/`

## Webchat (this workspace UI)

- Channel: `webchat:main`
- Default story namespace: `openclaw/`
- Behavior:
  - System-level / meta work (like building OpenAIOX) should be captured under:
    - `bf-os/docs/stories/openclaw/`

## WhatsApp (BF personal)

- Channel: `whatsapp:bf-personal` (placeholder label; replace with the real channel ID when known)
- Default story namespace: `whatsapp-bf/`
- Behavior:
  - When BF requests a structured piece of work (feature, funnel, growth experiment, etc.), the main agent should:
    1. Create or update a story in `bf-os/docs/stories/whatsapp-bf/` using the OpenClaw story template.
    2. Link that story ID in the conversation context.
    3. Use AIOX agents (from `OPENAIOX_AGENTS.md`) to drive the story forward.

## General Rules

- Stories are the **source of truth** for ongoing work; chats are the interface.
- A single chat channel can link to multiple stories, but each story should have a clear ID and namespace.
- BF can explicitly refer to a story by ID or title; the main agent should locate the corresponding file in `bf-os/docs/stories/`.

This file is declarative and may be refined as channels and workflows are concretely wired up.