# OpenAIOX Manifest

This file defines how OpenClaw and BF-OS (AIOX) coexist in a single workspace.

- OpenClaw workspace root: `./`
- BF-OS root (AIOX core): `./bf-os`
- Agents map: `./OPENAIOX_AGENTS.md`
- Story bindings: `./OPENAIOX_STORY_BINDINGS.md`

## Roles

- **OpenClaw**
  - Manages channels (WhatsApp, webchat, etc.)
  - Handles sessions, cron, skills, sub-agents
  - Provides tools and host runtime

- **BF-OS / AIOX**
  - Defines agents and personas (via markdown in `.aiox-core/development/agents/`)
  - Governs behavior via `.aiox-core/constitution.md`
  - Organizes work as stories in `docs/stories/`
  - Enforces CLI-first, story-driven, quality gates

OpenAIOX = OpenClaw as the interface + BF-OS/AIOX as the agent OS.

---

## Work Types and Default Pipelines

These are logical pipelines; actual behavior is implemented by using the mapped agents from `OPENAIOX_AGENTS.md`.

### 1. Product / Feature Development (`dev-feature`)

Default pipeline:

`@po → @architect → @dev → @qa → @devops`

- `@po`: Clarifies requirements, defines acceptance criteria
- `@architect`: Designs architecture and key decisions
- `@dev`: Implements code and updates File List
- `@qa`: Validates against acceptance criteria and quality gates
- `@devops`: Owns git push / releases (per AIOX constitution)

### 2. Bugfix / Maintenance (`bugfix`)

Default pipeline:

`@po → @dev → @qa → @devops`

### 3. Growth / Marketing Experiment (`growth-experiment`)

Default pipeline (example):

`@founder-growth-lead → @dg-cmo → @copy-chief → @paid-media-lead → @analytics-dashboard-lead`

- `@founder-growth-lead`: Aligns experiment with strategy
- `@dg-cmo`: Chooses channels / positioning
- `@copy-chief`: Crafts core messaging
- `@paid-media-lead`: Sets campaigns / structure
- `@analytics-dashboard-lead`: Defines measurement / dashboards

### 4. Custom Pipelines

BF can define custom pipelines ad hoc in stories under `bf-os/docs/stories/`. OpenClaw should treat pipelines as **declarative**: the story defines the order of agents; OpenClaw just routes questions/steps to the right persona.

---

## Governance Alignment

- All agents and workflows MUST respect:
  - `bf-os/.aiox-core/constitution.md`
  - `bf-os/AGENTS.md`
- OpenClaw itself does not bypass AIOX governance; it only:
  - selects agents,
  - applies their personas/instructions,
  - and writes/reads stories.

Authority rules (from AIOX) are treated as **intent-level** constraints in OpenAIOX:

- `@devops` is the exclusive owner of git push / PR / releases (at the intent level)
- `@architect` is the owner of architecture decisions
- `@qa` is the owner of quality verdicts
- `@po` / `@sm` own story creation and prioritization

OpenClaw will not claim these authorities outside the mapped agents.

---

## Usage Model (High-Level)

1. BF expresses work via OpenClaw (e.g. WhatsApp / webchat).
2. Work is captured as a **story** inside BF-OS (`bf-os/docs/stories/...`).
3. A pipeline of AIOX agents (from `OPENAIOX_AGENTS.md`) is applied to that story.
4. OpenClaw channels surface the conversation and results, while AIOX maintains process, quality, and governance.

This file is descriptive only; the actual runtime integration happens through the main OpenClaw agent using these conventions.