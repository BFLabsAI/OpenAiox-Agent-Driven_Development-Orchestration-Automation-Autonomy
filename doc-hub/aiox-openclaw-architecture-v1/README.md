# AIOX + OpenClaw Architecture v1

This is the v1 operating model for BF's hybrid agent stack.

The goal is simple: keep one clean interface for BF, but unlock multi-agent execution, role specialization, and optional Codex/Claude power without making the whole system dependent on ACP for every task.

## Core principle

AIOX is the role system.
OpenClaw is the runtime and orchestration layer.
ACP is an optional execution backend for agents that benefit from an external harness.

Said differently:

- AIOX defines *who* an agent is.
- OpenClaw decides *how* and *where* that agent runs.
- ACP is used when a task needs more autonomous or tool-heavy execution through Codex, Claude, Gemini, or similar harnesses.

## Layered architecture

### 1. BF interface layer

BF talks only to `main`.

`main` is the single visible assistant and owns:

- intake
- routing
- deciding whether work stays local, becomes a subagent task, or escalates to ACP
- combining outputs from multiple agents
- returning one coherent answer to BF

This avoids BF having to manage agent selection, runtime choice, or coordination manually.

### 2. AIOX role layer

AIOX agents are the semantic team. They are not the runtime.

Examples:

- `@dg-cmo`
- `@founder-growth-lead`
- `@copy-chief`
- `@architect`
- `@dev`
- `@qa`
- `@pm`
- `@po`
- `@revops-strategist`

Each AIOX agent provides:

- role
- decision style
- workflow preferences
- scope boundaries
- authority expectations

The source of truth stays in BF-OS under `bf-os/.aiox-core/development/agents/`.

### 3. OpenClaw native execution layer

Default execution should be native OpenClaw subagents.

This is the primary route for:

- planning
- research
- strategy
- copy
- CRM and growth operations
- moderate implementation work
- structured reviews
- internal orchestration

Why this is the default:

- simpler and more stable than ACP
- easier to observe and debug
- lower setup overhead
- enough for a large percentage of work
- keeps AIOX useful even if ACP is temporarily unavailable

### 4. ACP execution layer

ACP is not the default for everything. It is the high-power backend for agents that benefit from external harnesses like Codex or Claude.

Use ACP when work needs:

- long-lived autonomous sessions
- large repo implementation and refactors
- heavy iterative coding
- external coding harness behavior
- stronger task isolation with tool-rich execution

In this architecture, ACP powers selected AIOX agents when needed. It does not replace the AIOX role model.

## Routing model

The routing model is controlled by `main`.

### Mode A — direct main execution

Use when the request is small, obvious, or conversational.

Examples:

- quick answers
- small edits
- short planning moves
- interpretation and synthesis

### Mode B — native specialist execution

Use when one AIOX role clearly owns the task, but ACP is unnecessary.

Examples:

- `@dg-cmo` for a go-to-market angle
- `@copy-chief` for a carousel draft
- `@pm` for a spec outline
- `@qa` for structured review of a plan

Execution path:

`main` → OpenClaw subagent with AIOX persona → output back to `main`

### Mode C — ACP specialist execution

Use when one AIOX role owns the task *and* the work benefits from Codex/Claude style harness execution.

Examples:

- `@dev` implementing a feature across many files
- `@architect` reviewing codebase structure in a large repo
- `@qa` running deeper verification passes on implementation output

Execution path:

`main` → AIOX role selected → runtime escalated to ACP harness → output back to `main`

### Mode D — hybrid squad execution

Use when the work is multi-disciplinary.

Examples:

- launch a new AI agency offer
- design and ship a microsaas feature
- build funnel + messaging + implementation plan
- turn an idea into spec, build, validation, and launch asset

Execution path:

`main` → multiple AIOX agents → each assigned native or ACP runtime based on task type → outputs consolidated by `main`

## Runtime separation: role != engine

This is one of the most important rules in the architecture.

The role is the AIOX identity.
The engine is the runtime used for that task.

That means:

- `@dev` can run as a native OpenClaw subagent for lightweight work
- `@dev` can also run through ACP with Codex for heavier implementation
- `@copy-chief` can run natively for most work, but could escalate to ACP if a longer creative session is useful
- `@architect` can stay native for planning but escalate to ACP when codebase-level analysis is needed

This gives maximum flexibility without role confusion.

## Recommended runtime policy by agent

### Native-first agents

These should default to OpenClaw subagents and escalate to ACP only when clearly useful:

- `@dg-cmo`
- `@founder-growth-lead`
- `@copy-chief`
- `@pm`
- `@po`
- `@revops-strategist`
- `@sales-qualification-lead`
- `@social-media-manager`
- `@crm-lifecycle-lead`

### ACP-capable agents

These should support both native and ACP execution, with ACP preferred for heavier work:

- `@dev`
- `@architect`
- `@qa`
- `@data-engineer`
- `@ux-design-expert`
- `@ux-conversion-lead`

## Suggested harness preference map

This is not mandatory, but it is a pragmatic v1 default.

- `@dev` → Codex first
- `@architect` → Codex first
- `@qa` → Codex first
- `@copy-chief` → Claude first
- `@dg-cmo` → Claude first
- `@founder-growth-lead` → Claude first

The point is not brand loyalty. The point is assigning the engine that best fits the work style.

## Main orchestration contract

`main` must follow these rules.

First, BF always talks to `main`, never to raw worker sessions unless explicitly requested.

Second, `main` should prefer the lightest execution mode that preserves quality.

Third, `main` should avoid fake delegation. If it claims it used an agent, it should actually route work to a separate session when the tooling supports that.

Fourth, `main` should hide internal complexity and return one coherent result unless BF asks for the internal trace.

Fifth, `main` should use squads for genuinely multi-disciplinary work instead of overloading one agent.

## Task lifecycle v1

Every non-trivial task should follow a simple state model:

`Inbox → Routed → In Progress → Review → Done | Blocked | Failed`

Ownership:

- `main` owns routing and state transitions
- worker agents own execution inside their assigned scope
- reviewer agents own verification when applicable

## Handoff contract between agents

Every handoff should contain five things:

1. what was done
2. where the artifact lives
3. how to verify it
4. known risks or gaps
5. the next expected action

This prevents vague multi-agent coordination.

## What v1 should implement first

The first implementation should stay tight.

### Phase 1 — stable native multi-agent

Implement these AIOX roles first through native OpenClaw orchestration:

- `main`
- `@dg-cmo`
- `@copy-chief`
- `@founder-growth-lead`
- `@architect`
- `@dev`
- `@qa`

Goal of phase 1:

- prove routing works
- prove multiple isolated sessions can collaborate cleanly
- prove outputs can be consolidated well
- prove squads are useful before ACP complexity is layered in

### Phase 2 — selective ACP escalation

Add ACP only to the roles where the payoff is clear:

- `@dev`
- `@architect`
- `@qa`
- optional later: `@copy-chief`, `@dg-cmo`

Goal of phase 2:

- preserve the same AIOX role system
- swap runtime only when needed
- keep `main` orchestration unchanged from BF's perspective

### Phase 3 — policy-based auto-routing

Once enough examples exist, `main` should route automatically using rules like:

- coding-heavy + multi-file = prefer ACP `@dev`
- strategic narrative = prefer native `@founder-growth-lead` or `@dg-cmo`
- launch asset = squad of `@dg-cmo` + `@copy-chief`
- feature delivery = squad of `@pm` + `@architect` + `@dev` + `@qa`

## Anti-patterns

Do not confuse these layers.

### Bad pattern 1

Treating `dg-cmo` as if it were an ACP harness id.

Why it's wrong:

`dg-cmo` is an AIOX role, not a built-in acpx harness alias.

### Bad pattern 2

Forcing ACP for all agents.

Why it's wrong:

It adds fragility and setup complexity where native OpenClaw execution is enough.

### Bad pattern 3

Running everything inside `main` while pretending it was delegated.

Why it's wrong:

You lose the benefit of isolation, real specialization, and observability.

### Bad pattern 4

Letting BF coordinate worker agents manually.

Why it's wrong:

The system should reduce orchestration burden, not increase it.

## v1 operating rules

1. BF speaks to `main`
2. `main` chooses role and runtime
3. AIOX defines persona and workflow semantics
4. OpenClaw subagents are the default execution path
5. ACP is used selectively for high-value specialized execution
6. Results come back to `main` for final synthesis
7. Multi-agent is normal for complex tasks, not an exception

## Example flows

### Example 1 — AI agency market post

BF asks for a strong carousel on the AI agency market.

Recommended flow:

- `main` routes market angle to `@dg-cmo`
- `@dg-cmo` runs natively and defines the narrative angle
- `main` routes content drafting to `@copy-chief`
- `@copy-chief` runs natively and writes the carousel
- optional `@founder-growth-lead` reviews positioning
- `main` returns final post

### Example 2 — ship a new feature

BF asks to build a feature for a product.

Recommended flow:

- `main` routes scope framing to `@pm`
- `@architect` defines system shape
- `@dev` implements, likely via ACP if heavy
- `@qa` validates, native or ACP depending on depth
- `main` consolidates status and next steps

### Example 3 — launch a new offer

BF asks to define and launch a new AI service offer.

Recommended flow:

- `@founder-growth-lead` defines offer thesis
- `@dg-cmo` defines narrative and positioning
- `@copy-chief` creates landing page and social copy
- `@revops-strategist` suggests qualification and funnel logic
- `main` returns the complete package

## Immediate next actions

The next implementation step after this document should be:

1. create a formal registry for AIOX agents with runtime defaults
2. define routing rules for `main`
3. test native multi-agent orchestration first
4. enable ACP only after native orchestration is clean

## v1 summary

This architecture gives BF full power because it separates concerns cleanly.

- AIOX gives the system intelligence structure
- OpenClaw gives it execution and orchestration
- ACP adds extra horsepower only where justified

That means the stack can be powerful, modular, and resilient instead of becoming a brittle ACP-only tower.
