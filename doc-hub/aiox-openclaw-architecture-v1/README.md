# AIOX + OpenClaw v1

This folder now has **two complete layers** instead of one mixed document.

## 1. Architecture layer

Read this first if the goal is to understand the operating model, system boundaries, and runtime philosophy.

- `ARCHITECTURE.md`

This document explains:

- why AIOX, OpenClaw, subagents, and ACP are different layers
- why `main` is the single front door for BF
- how OpenClaw native spawned sessions fit into multi-agent execution
- when to use native subagents versus ACP
- how roles and engines stay separate

## 2. Implementation-spec layer

Read this when the goal is to **change the system**, especially by delegating work to Codex or another strong builder agent.

- `IMPLEMENTATION_SPEC.md`

This document is intentionally more explicit and execution-oriented. It tells a builder:

- what files are the current source of truth
- what gaps exist in the current setup
- what concrete files to create or edit
- what behavior to implement in `main`
- how to represent AIOX roles inside OpenClaw
- what acceptance criteria define a successful v1
- how to validate spawned sessions, routing, and hybrid runtime behavior

## Source of truth map

When in doubt, use this map.

### OpenClaw agent runtime state

- Installed OpenClaw agents: `~/.openclaw/agents/`
- OpenClaw workspace: `/root/.openclaw/workspace`
- OpenClaw runtime config: `~/.openclaw/openclaw.json`

### AIOX role definitions

- Canonical AIOX personas: `bf-os/.aiox-core/development/agents/`
- OpenClaw ↔ AIOX mapping layer: `OPENAIOX_AGENTS.md`

### Docs and implementation planning

- Architecture model: `doc-hub/aiox-openclaw-architecture-v1/ARCHITECTURE.md`
- Implementation plan/spec: `doc-hub/aiox-openclaw-architecture-v1/IMPLEMENTATION_SPEC.md`

## Why the split matters

The old single doc mixed vision and implementation. That made it good for discussion but weaker for delegation.

The new structure solves that:

- `ARCHITECTURE.md` is for understanding the system.
- `IMPLEMENTATION_SPEC.md` is for changing the system.

This makes the docs much more usable for Codex + AIOX hard lifting.
