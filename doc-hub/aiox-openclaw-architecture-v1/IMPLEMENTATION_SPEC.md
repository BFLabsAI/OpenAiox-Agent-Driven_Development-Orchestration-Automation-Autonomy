# AIOX + OpenClaw v1 — Implementation Spec

This document is for implementation.

It is written to be specific enough that Codex, Claude, or another strong builder agent can pick it up and do the hard lifting.

It assumes the architecture in `ARCHITECTURE.md` has already been accepted.

## Purpose

Build a v1 hybrid system where:

- BF speaks only to `main`
- AIOX remains the role/workflow layer
- OpenClaw native subagents provide the default multi-agent path through real spawned sessions
- ACP is optional and added selectively for roles where external harnesses provide real upside

## Critical clarifications

### Clarification 1 — OpenClaw multi-agent does not require ACP

The v1 system must treat native OpenClaw spawned subagent sessions as the default multi-agent mechanism.

Implementation implication:

- any routing/orchestration logic must support `runtime="subagent"` first
- the system must not assume ACP is necessary just because multiple agents are involved

### Clarification 2 — AIOX roles are not ACP harness ids

Names like `dg-cmo`, `architect`, and `copy-chief` are role identities, not necessarily valid acpx harness aliases.

Implementation implication:

- never treat AIOX role ids as if they were automatically valid ACP `agentId` values
- maintain a distinct mapping between:
  - AIOX role id
  - OpenClaw agent id
  - runtime default
  - optional ACP harness preference

### Clarification 3 — delegation claims must map to real sessions

If the system says it used a worker agent, it should correspond to a real spawned session whenever tooling supports that.

Implementation implication:

- avoid fake in-thread simulation when the architecture says the task was delegated
- for native multi-agent, create real spawned subagent sessions

## Source-of-truth files and directories

A builder agent should use the following as canonical references.

### AIOX role source of truth

- `bf-os/.aiox-core/development/agents/`

Each markdown file there defines a role/persona/workflow style.

### OpenClaw agent/runtime source of truth

- `~/.openclaw/agents/`
- `~/.openclaw/openclaw.json`

### Mapping layer

- `OPENAIOX_AGENTS.md`

### New v1 docs

- `doc-hub/aiox-openclaw-architecture-v1/ARCHITECTURE.md`
- `doc-hub/aiox-openclaw-architecture-v1/IMPLEMENTATION_SPEC.md`

## Current observed gap

The current setup has:

- AIOX personas
- an OpenClaw workspace
- a mapping doc
- a concept of multiple agents

But it does not yet have a clean, explicit implementation of:

- formal role registry
- routing policy for `main`
- runtime selection policy per role
- explicit native-first multi-agent orchestration
- clearly documented escalation from native subagents to ACP

This spec fills that gap.

## Required outputs for v1

The builder should produce these outputs.

### Output 1 — formal agent registry

Create a machine-readable registry for AIOX/OpenClaw integration.

Recommended path:

- `openaiox-context/agent-registry.json`

Recommended structure:

```json
{
  "agents": [
    {
      "id": "dg-cmo",
      "personaFile": "bf-os/.aiox-core/development/agents/dg-cmo.md",
      "domain": "growth-strategy",
      "defaultRuntime": "subagent",
      "acpEligible": true,
      "preferredHarness": "claude",
      "notes": "Native-first. Escalate to ACP only for long autonomous creative/strategy sessions."
    }
  ]
}
```

Minimum required fields per agent:

- `id`
- `personaFile`
- `domain`
- `defaultRuntime`
- `acpEligible`
- `preferredHarness`
- `notes`

### Output 2 — v1 priority role set

The registry should include at least these roles in v1:

- `dg-cmo`
- `founder-growth-lead`
- `copy-chief`
- `architect`
- `dev`
- `qa`
- `pm`
- `po`

Additional roles can be added, but the builder should get these eight working first.

### Output 3 — routing policy document

Create a concrete routing policy file for `main`.

Recommended path:

- `openaiox-context/main-routing-policy.md`

This file should define:

- when `main` solves directly
- when `main` spawns a native subagent
- when `main` escalates a role to ACP
- when `main` creates a hybrid squad
- what signals imply one path vs another

It should contain real examples, not only abstract principles.

### Output 4 — runtime selection rules

Create a concrete runtime policy file.

Recommended path:

- `openaiox-context/runtime-selection-rules.md`

This file should include rules like:

- coding-heavy + multi-file → prefer ACP for `dev`
- strategy memo → prefer native `dg-cmo`
- copy drafting → prefer native `copy-chief`
- architecture on large codebase → prefer ACP `architect`
- review/validation of implementation → native `qa` first, ACP if deeper execution is required

### Output 5 — main prompt/orchestration update

Update the `main` agent instructions or surrounding routing docs so `main` explicitly understands:

- subagents create real spawned sessions
- AIOX roles are semantic roles, not raw ACP harness ids
- native subagents are the default multi-agent path
- ACP is selective and role-aware

The exact file(s) may depend on current OpenClaw/BF workspace structure. The builder must inspect the current agent docs/config and choose the smallest correct intervention point.

Likely candidate locations to inspect:

- `AGENTS.md`
- `OPENAIOX_AGENTS.md`
- any `main`-specific agent metadata under `~/.openclaw/agents/main/`
- any routing docs already present in workspace

### Output 6 — explicit source-of-truth section in docs

Ensure the final docs clearly point to where to find:

- OpenClaw installed agents
- AIOX persona files
- current OpenClaw config
- mapping layer
- v1 registry/policy files

This is needed so future builder agents do not guess.

## Implementation tasks

The builder should work in the following order.

## Task 1 — inspect and normalize source-of-truth references

Confirm that the following exist and reflect reality:

- `~/.openclaw/agents/`
- `bf-os/.aiox-core/development/agents/`
- `OPENAIOX_AGENTS.md`
- `~/.openclaw/openclaw.json`

If paths differ in practice, update the docs/spec to match reality instead of preserving stale assumptions.

Acceptance criteria:

- all source-of-truth paths in the docs are accurate
- doc references are consistent

## Task 2 — build the first formal registry

Create `openaiox-context/agent-registry.json`.

The builder must not try to encode every possible role at first. Start with the v1 priority set.

Acceptance criteria:

- file exists
- all v1 priority roles are present
- each role includes persona path, domain, default runtime, ACP eligibility, and preferred harness

## Task 3 — define routing policy for `main`

Create `openaiox-context/main-routing-policy.md`.

It must explain what `main` should do when BF sends:

- a quick request
- a strategy request
- a content request
- a feature request
- a review request
- a mixed launch request

Acceptance criteria:

- contains explicit decision logic
- contains examples
- clearly distinguishes native subagent vs ACP escalation

## Task 4 — define runtime policy

Create `openaiox-context/runtime-selection-rules.md`.

Acceptance criteria:

- native-first philosophy is explicit
- ACP escalation rules are explicit
- examples tie role + task type + runtime together

## Task 5 — tighten `OPENAIOX_AGENTS.md`

Update `OPENAIOX_AGENTS.md` so it more clearly states:

- AIOX roles are semantic role handles
- OpenClaw native subagents are the default execution path for multi-agent
- ACP is optional and selective
- `main` is the orchestrator
- canonical role files live in BF-OS

Acceptance criteria:

- no ambiguity that AIOX role ids are not the same thing as acpx harness ids
- no ambiguity that subagents create real spawned sessions in OpenClaw

## Task 6 — update system-facing docs/instructions for `main`

The builder should locate the most appropriate instruction file(s) and update them so `main` follows the v1 operating model more explicitly.

This may involve one or more of:

- `AGENTS.md`
- `OPENAIOX_AGENTS.md`
- another workspace doc that `main` uses as instruction context

The builder should prefer the smallest, clearest change set.

Acceptance criteria:

- `main` is instructed to prefer native subagent orchestration first
- `main` is instructed not to conflate role ids with ACP harness ids
- `main` is instructed to expose one coherent interface to BF

## Optional Task 7 — ACP readiness plan

Do not block v1 on ACP.

Instead, create a separate ACP-readiness note.

Recommended path:

- `openaiox-context/acp-readiness-plan.md`

This file should define:

- what config is required to enable ACP cleanly
- what roles are ACP candidates first
- what harness mapping is preferred
- how to validate ACP health before production use

Acceptance criteria:

- ACP setup is documented as an optional phase
- no part of the core v1 depends on ACP being ready

## Suggested runtime defaults for v1

These are the recommended defaults the builder should encode unless there is strong evidence otherwise.

### Native-first

- `dg-cmo`
- `founder-growth-lead`
- `copy-chief`
- `pm`
- `po`

### Hybrid / ACP-capable

- `architect`
- `dev`
- `qa`

### Suggested harness preference when ACP is used

- `dev` → `codex`
- `architect` → `codex`
- `qa` → `codex`
- `copy-chief` → `claude`
- `dg-cmo` → `claude`
- `founder-growth-lead` → `claude`

## Validation plan

The builder must include a validation section in its final delivery.

Validation should cover at least the following.

### Validation A — doc correctness

Check that all path references and source-of-truth claims match the actual repo/workspace.

### Validation B — native multi-agent clarity

Check that the docs now clearly state that OpenClaw subagents create real spawned sessions.

### Validation C — role/runtime separation

Check that the docs clearly separate:

- AIOX role id
- OpenClaw execution runtime
- ACP harness id

### Validation D — delegatability to Codex

Check that a builder agent could now read the spec and know:

- what to inspect
- what to create
- what to edit
- what acceptance criteria to satisfy

### Validation E — no ACP dependency leakage

Check that the v1 design remains valid even if ACP is still disabled or unhealthy.

## Builder guidance

If Codex or another strong builder agent is given this spec, it should behave like this:

- inspect before editing
- preserve the architecture split between concept and implementation
- prefer adding explicit registry/policy files over burying logic in prose
- minimize scattered edits
- keep source-of-truth references obvious
- avoid implementing ACP-first assumptions into the core v1

## Non-goals for v1

The builder should not try to solve everything now.

Not required for v1:

- universal ACP support for every role
- perfect auto-routing for all future task types
- complete replacement of current agent docs
- deep runtime plugin changes inside OpenClaw core

v1 is about clarity, routing structure, and an implementation-ready foundation.

## Definition of done

v1 implementation docs are done when all of this is true:

- there is a clean architecture doc
- there is a concrete implementation spec
- source-of-truth locations are explicit
- native spawned-session multi-agent behavior is documented clearly
- role/runtime/harness distinctions are explicit
- `main`'s orchestration expectations are clear
- a builder agent can pick up the spec and execute without guessing core intent

That is the bar.
