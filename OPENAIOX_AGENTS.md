# OpenAIOX Agents Map

This file maps BF-OS / AIOX agents into the OpenClaw workspace.

BF-OS root: `./bf-os`
AIOX core agents: `./bf-os/.aiox-core/development/agents/`

Each agent below is addressable by its `@id` and backed by a markdown persona file.

## Core Product / Tech Agents

- `@architect`
  - File: `bf-os/.aiox-core/development/agents/architect.md`
  - Role: System / software architecture decisions.

- `@dev`
  - File: `bf-os/.aiox-core/development/agents/dev.md`
  - Role: Implementation / coding.

- `@qa`
  - File: `bf-os/.aiox-core/development/agents/qa.md`
  - Role: Quality gates, validation.

- `@pm`
  - File: `bf-os/.aiox-core/development/agents/pm.md`
  - Role: Product management.

- `@po`
  - File: `bf-os/.aiox-core/development/agents/po.md`
  - Role: Product owner / backlog authority.

- `@sm`
  - File: `bf-os/.aiox-core/development/agents/sm.md`
  - Role: Scrum master / story flow.

- `@devops`
  - File: `bf-os/.aiox-core/development/agents/devops.md`
  - Role: Git push / releases / infra (per AIOX constitution).

- `@data-engineer`
  - File: `bf-os/.aiox-core/development/agents/data-engineer.md`

- `@ux-design-expert`
  - File: `bf-os/.aiox-core/development/agents/ux-design-expert.md`

## Growth / Marketing Agents

- `@copy-chief`
  - File: `bf-os/.aiox-core/development/agents/copy-chief.md`

- `@dg-cmo`
  - File: `bf-os/.aiox-core/development/agents/dg-cmo.md`

- `@marketing-ops-planner`
  - File: `bf-os/.aiox-core/development/agents/marketing-ops-planner.md`

- `@paid-media-lead`
  - File: `bf-os/.aiox-core/development/agents/paid-media-lead.md`

- `@revops-strategist`
  - File: `bf-os/.aiox-core/development/agents/revops-strategist.md`

- `@sales-qualification-lead`
  - File: `bf-os/.aiox-core/development/agents/sales-qualification-lead.md`

- `@social-media-manager`
  - File: `bf-os/.aiox-core/development/agents/social-media-manager.md`

- `@analytics-dashboard-lead`
  - File: `bf-os/.aiox-core/development/agents/analytics-dashboard-lead.md`

- `@crm-lifecycle-lead`
  - File: `bf-os/.aiox-core/development/agents/crm-lifecycle-lead.md`

- `@founder-growth-lead`
  - File: `bf-os/.aiox-core/development/agents/founder-growth-lead.md`

- `@ux-conversion-lead`
  - File: `bf-os/.aiox-core/development/agents/ux-conversion-lead.md`

## Meta / System Agents

- `@aiox-master`
  - File: `bf-os/.aiox-core/development/agents/aiox-master.md`
  - Role: Oversees AIOX behavior / governance.

- `@skill-manager`
  - File: `bf-os/.aiox-core/development/agents/skill-manager.md`

- `@squad-creator`
  - File: `bf-os/.aiox-core/development/agents/squad-creator.md`

- `@falcon`
  - File: `bf-os/.aiox-core/development/agents/falcon.md`
  - Role: BF personal copilot persona.

---

## How this is used (v1 contract)

- When BF requests a specific agent (e.g. `@dev`, `@architect`, `@qa`), the OpenClaw main agent will:
  1. Load the corresponding markdown file from `bf-os/.aiox-core/development/agents/`.
  2. Treat its contents as persona / behavior instructions for that turn or sub-task.
  3. Preserve AIOX authority rules (e.g. only `@devops` is considered to "own" git push / releases at the intent level).

- All agent definitions remain canonical inside **BF-OS**; OpenClaw only reads them and applies them, it does not fork or duplicate.

This file is the OpenAIOX v1 mapping layer: OpenClaw ←→ BF-OS / AIOX agents.
