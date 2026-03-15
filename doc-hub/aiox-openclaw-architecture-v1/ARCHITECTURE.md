# AIOX + OpenClaw Architecture v1

This document explains the operating model.

It is not the implementation spec. Its job is to make the system legible.

## The core idea

BF should get one clean interface and full power behind it.

That means the stack has to separate four different things that are easy to blur together:

- BF-facing assistant behavior
- AIOX role identity
- OpenClaw execution/runtime behavior
- ACP-based external harness execution

When these are separated cleanly, the system gets stronger instead of more confusing.

## The four layers

### 1. BF interface layer

BF talks only to `main`.

`main` is the only agent that should normally speak directly to BF. It owns:

- intake
- interpretation
- task routing
- orchestration
- consolidation
- final response

The point is simple: BF should not have to coordinate worker agents manually.

## 2. AIOX role layer

AIOX is the **role and workflow system**.

AIOX agents define:

- who an agent is
- what domain it owns
- how it tends to think
- what kind of workflow it prefers
- where its authority starts and stops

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

Important: these are not automatically runtime engines. They are roles.

## 3. OpenClaw native execution layer

This is the default multi-agent engine.

When `main` launches OpenClaw subagents, it creates **spawned sessions**. Those are real isolated sessions, not pretend delegation inside the same thread.

That matters a lot.

Native OpenClaw subagents are the first-class path for:

- multi-agent orchestration
- parallel specialist work
- isolation between worker contexts
- work that benefits from a separate session but does not require an external harness

So when this architecture says “use subagents,” it means:

- `main` spawns a real worker session
- the worker gets its own context/task scope
- that worker runs independently
- the result comes back to `main`

This is native OpenClaw multi-agent behavior.

It should be the default because it is:

- simpler
- easier to validate
- easier to debug
- cheaper in complexity
- less dependent on ACP health

## 4. ACP execution layer

ACP is a separate execution backend for agent harnesses like Codex, Claude, Gemini, and similar tools.

ACP is not required for multi-agent in OpenClaw.

That is worth repeating clearly:

**OpenClaw can do multi-agent through native spawned subagent sessions without ACP.**

ACP exists for cases where a task benefits from an external harness with its own capabilities, session model, or execution behavior.

Typical ACP-worthy cases:

- large repo implementation
- heavy coding/refactors
- long-lived autonomous coding sessions
- tasks where Codex/Claude as a harness is materially useful

So the system should not confuse “multi-agent” with “ACP”.

## The most important separation: role != runtime != engine

This architecture depends on three things staying separate.

### Role

The role is the AIOX identity.

Examples:

- `@dev`
- `@architect`
- `@dg-cmo`

### Runtime

The runtime is how OpenClaw executes the role.

Examples:

- direct `main` execution
- native OpenClaw subagent session
- ACP-backed session

### Engine

The engine is the actual underlying model or external harness used in that runtime.

Examples:

- OpenClaw's own configured model
- Codex via ACP
- Claude via ACP

This distinction unlocks flexibility.

`@dev` can stay the same role while changing runtime and engine depending on the task.

## Default operating model

The default operating model is:

- `main` receives the task
- `main` decides which AIOX role owns it
- `main` decides the cheapest runtime that still preserves quality
- if needed, `main` spawns one or more worker sessions
- `main` consolidates the result and speaks to BF

## The four execution modes

### Mode A — main solves directly

Best for:

- simple requests
- conversational synthesis
- quick edits
- small internal tasks

### Mode B — native specialist subagent

Best for:

- one clear role
- moderate complexity
- tasks that benefit from a separate session
- research, planning, copy, strategic analysis, review

Execution path:

`main` → spawn native OpenClaw subagent → worker returns result → `main` consolidates

### Mode C — ACP specialist

Best for:

- one clear role
- need for Codex/Claude/Gemini-style harness execution
- long or tool-heavy work

Execution path:

`main` → choose role → run via ACP-backed session → worker returns result → `main` consolidates

### Mode D — hybrid squad

Best for:

- multi-disciplinary work
- planning + execution + review
- launch, feature delivery, offer creation, funnel design, content systems

Execution path:

`main` → route tasks to multiple roles → some run as native subagents, some via ACP → `main` combines outputs

## Native-first philosophy

AIOX should not become dependent on ACP for basic usefulness.

That is why the architecture is native-first.

Native OpenClaw subagents should cover most of the stack by default. ACP should be used selectively as a power-up, not as the only way the system can function.

This makes the system:

- more resilient
- easier to boot and recover
- easier to test incrementally
- less likely to fail because one external runtime is unhealthy

## Suggested runtime policy by role

### Native-first roles

These roles should usually run as OpenClaw native spawned sessions:

- `@dg-cmo`
- `@founder-growth-lead`
- `@copy-chief`
- `@pm`
- `@po`
- `@revops-strategist`
- `@sales-qualification-lead`
- `@social-media-manager`
- `@crm-lifecycle-lead`

### Hybrid-capable roles

These roles should support both native and ACP execution, with escalation when the task justifies it:

- `@dev`
- `@architect`
- `@qa`
- `@data-engineer`
- `@ux-design-expert`
- `@ux-conversion-lead`

## Source-of-truth map

This doc intentionally does not inline every agent.

Use these locations as source of truth.

### OpenClaw agents

Installed OpenClaw agents live at:

- `~/.openclaw/agents/`

This is the source of truth for what OpenClaw agents exist on this machine.

### AIOX personas

Canonical AIOX role definitions live at:

- `bf-os/.aiox-core/development/agents/`

This is the source of truth for AIOX personas and role behavior.

### Mapping between them

The current mapping layer lives at:

- `OPENAIOX_AGENTS.md`

This is the bridge document between OpenClaw and BF-OS/AIOX.

## Main orchestration contract

`main` must follow these rules.

First, BF talks to `main`, not to raw workers by default.

Second, if `main` says work was delegated, that delegation should correspond to a real spawned session when the tooling allows it.

Third, `main` should prefer the lightest runtime that still preserves quality.

Fourth, `main` should escalate to a squad when the work is truly multi-disciplinary.

Fifth, `main` should keep the internal complexity mostly hidden unless BF asks to inspect it.

## v1 system goal

The goal of v1 is not to make every part of AIOX perfect at once.

The goal is to create a stack where:

- AIOX roles are real and useful
- OpenClaw spawned sessions provide native multi-agent execution
- ACP is available as a high-power option instead of a dependency for everything
- BF gets one coherent operating interface

That is the architecture.

For exactly what to edit, create, and validate in the code/config/docs, read `IMPLEMENTATION_SPEC.md`.
