# OpenAIOX Agent Plan

Goal: Treat AIOX agents (from BF-OS) as real sub-agents inside OpenClaw, each with its own identity (SOUL), behavior, and session, orchestrated by the main agent.

This plan does **not** modify OpenClaw core or the global agents selector. It defines how to wire AIOX agents into this workspace using existing OpenClaw capabilities.

---

## 1. Agent Model

Each AIOX agent (e.g. `@aiox-master`, `@dg-cmo`, `@dev`, etc.) becomes an OpenClaw **sub-agent** with:

- A handle: `@aiox-master`, `@dg-cmo`, ...
- A persona source file: `bf-os/.aiox-core/development/agents/<id>.md`
- A local identity folder (optional but recommended):
  - `agents/<id>/SOUL.md`
  - plus any extra notes/configs if needed
- One or more sessions spawned via `sessions_spawn`, labeled with the handle.

The main agent (Falcon) is the router/orchestrator. It decides which sub-agent to use and when.

---

## 2. Folder & Files

### 2.1. Mapping (already created)

- `OPENAIOX_AGENTS.md`
  - Maps `@agent` handles to their AIOX persona files under `bf-os/.aiox-core/development/agents/`.

### 2.2. Identity folders for key agents

For each important AIOX agent we want as a "real" sub-agent, create:

- `agents/aiox-master/SOUL.md`
- `agents/dg-cmo/SOUL.md`
- Later: `agents/dev/SOUL.md`, `agents/architect/SOUL.md`, etc.

Each `SOUL.md` should:
- Describe the agent's role in the OpenAIOX system.
- Point explicitly to its source persona file in BF-OS.
- Capture any OpenClaw-specific behavior (how it should interact with channels, stories, etc.).

### 2.3. Existing stubs

We already created markdown stubs:
- `agents/@aiox-master.md`
- `agents/@dg-cmo.md`

These are lightweight references. They can remain as-is or be redirected/merged with the identity folders above.

---

## 3. Session Orchestration

### 3.1. Spawning sub-agent sessions

When BF wants to use a specific agent (e.g. `@aiox-master`):

1. The main agent (Falcon) will call `sessions_spawn` with:
   - `label`: `@aiox-master`
   - `runtime`: `subagent`
   - `task`: a short description of the job
2. This creates an isolated session for that agent.
3. Falcon forwards context/messages to that session using `sessions_send`.

The same pattern applies to `@dg-cmo` and other agents.

### 3.2. Routing logic (conceptual)

- From BF's perspective:
  - "Falcon, manda isso para o @aiox-master" → Falcon forwards to that sub-agent session.
  - "Agora deixa o @dg-cmo cuidar da estratégia de growth" → Falcon forwards to `@dg-cmo` session.

- The sub-agent persona is derived from the AIOX file indicated in `OPENAIOX_AGENTS.md` and reinforced by its `SOUL.md` (if present).

---

## 4. Stories Integration (with BF-OS)

- Stories live under `bf-os/docs/stories/`.
- Bindings are defined in `OPENAIOX_STORY_BINDINGS.md`.
- For structured work:
  - Falcon creates/updates a story file.
  - Different AIOX agents (via sub-agent sessions) work on that story in sequence or in parallel.

Example: feature work (`dev-feature` pipeline)
- `@po` clarifies story
- `@architect` designs
- `@dev` implements
- `@qa` validates
- `@devops` owns release intent

---

## 5. Future Enhancements

- Implement an `agent-sync` script that:
  - Scans `bf-os/.aiox-core/development/agents/`.
  - Updates `OPENAIOX_AGENTS.md` automatically.
  - Creates/updates `agents/<id>/SOUL.md` stubs for each agent.
- Extend the OpenClaw UI (openclaw-control) to:
  - Read `OPENAIOX_AGENTS.md` or `agents/`.
  - Render each AIOX agent as a visible agent card/entry.

---

## 6. How BF Uses This in Practice

Short-term (without UI changes):

- BF talks to Falcon (main agent) and uses phrases like:
  - "atua como @aiox-master para X"
  - "atua como @dg-cmo para planejar o funil Y"
- Falcon loads the corresponding AIOX persona and responds in that mode.

Medium-term (with sub-agent sessions):

- BF can say:
  - "cria uma sessão com @aiox-master para governança do OpenAIOX"
  - "manda este contexto para o @dg-cmo focar em growth"
- Falcon spawns and routes to sub-agent sessions labeled accordingly.

This plan is intentionally incremental: it works today with the current OpenClaw runtime and can later be hooked into a richer UI and more explicit agent registry if/when available.