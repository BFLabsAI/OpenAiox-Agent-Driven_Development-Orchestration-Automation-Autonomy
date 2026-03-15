# 00 — Source of Truth Index

This document is the canonical index for where truth currently lives across the AIOX/BF-OS + OpenClaw stack.

Its purpose is simple: future implementation work must not guess where roles, workflows, runtime state, or configuration come from.

This file should stay short, direct, and aggressively practical.

## Scope

This index covers four categories of truth:

- AIOX role and workflow truth
- AIOX infrastructure and execution truth
- OpenClaw runtime and agent truth
- OpenClaw ↔ AIOX integration truth

## 1. AIOX role truth

### Canonical AIOX agent personas

Path:

- `bf-os/.aiox-core/development/agents/`

What lives here:

- canonical agent/persona markdown files
- command surfaces per agent
- role descriptions and behavioral expectations
- category-level organization of the AIOX team

Examples observed:

- `bf-os/.aiox-core/development/agents/dev.md`
- `bf-os/.aiox-core/development/agents/architect.md`
- `bf-os/.aiox-core/development/agents/dg-cmo.md`
- `bf-os/.aiox-core/development/agents/founder-growth-lead.md`
- `bf-os/.aiox-core/development/agents/qa.md`
- `bf-os/.aiox-core/development/agents/squad-creator.md`

Important note:

This directory is currently the primary source of truth for **who** an AIOX agent is.

### AIOX agent catalog / overview

Path:

- `bf-os/.aiox-core/development/agents/agents-overview.md`

What it provides:

- high-level catalog of the AIOX agent set
- role summaries
- command surfaces like `*help`, `*guide`, `*develop`, `*review`, etc.
- category groupings

Important note:

This file is useful as a catalog, but the persona markdown files remain more canonical for role-specific behavior.

## 2. AIOX workflow truth

### Development workflow definitions

Path:

- `bf-os/.aiox-core/development/workflows/`

Observed examples:

- `spec-pipeline.yaml`
- `story-development-cycle.yaml`
- `development-cycle.yaml`
- `epic-orchestration.yaml`
- `qa-loop.yaml`
- `brownfield-discovery.yaml`
- `greenfield-fullstack.yaml`

What lives here:

- workflow YAML definitions
- multi-step process definitions
- development execution patterns
- orchestration-ready workflow documents

Important note:

This directory is the clearest current source of truth for reusable AIOX workflow definitions.

### Workflow documentation and management hints

Paths:

- `bf-os/.aiox-core/development/workflows/README.md`
- `bf-os/.aiox-core/scripts/workflow-management.md`
- `bf-os/.aiox-core/data/workflow-chains.yaml`
- `bf-os/.aiox-core/data/workflow-patterns.yaml`
- `bf-os/.aiox-core/data/workflow-state-schema.yaml`

What they suggest:

- workflows are a first-class AIOX concept
- there is pattern/state machinery beyond simple persona prompts
- execution and workflow governance likely exist deeper in core/orchestration modules

## 3. AIOX squad truth

### Local BF-OS squads

Paths:

- `bf-os/squads/`
- `bf-os/squads/dg-demand-generation-squad/`

Observed files:

- `bf-os/squads/dg-demand-generation-squad/squad.yaml`
- `bf-os/squads/dg-demand-generation-squad/workflows/`

What lives here:

- squad definitions
- squad membership
- task lists
- workflow references
- squad-level config/templates/scripts/tools/checklists

Important note:

Squads are not hypothetical. They are already represented as structured assets in BF-OS.

### Squad schemas

Paths:

- `bf-os/.aiox-core/schemas/squad-schema.json`
- `bf-os/.aiox-core/schemas/squad-design-schema.json`

What they indicate:

- squad structure is formalized, not only described in prose
- future OpenClaw integration should treat squad support as a real parity target

### Squad skills / related assets

Observed paths:

- `bf-os/.agents/skills/squads`
- `bf-os/.claude/skills/squads`
- `bf-os/.codex/agents/squad-creator.md`
- `bf-os/.gemini/commands/aiox-squad-creator.toml`
- `bf-os/.github/agents/squad-creator.agent.md`

Why this matters:

AIOX already appears to have distribution/adaptation layers for different environments. OpenClaw integration should be treated as another adaptation target, not as a reinvention of the underlying capability.

## 4. AIOX infrastructure truth

### Infrastructure base module

Path:

- `bf-os/.aiox-core/infrastructure/`

Key subpaths observed:

- `bf-os/.aiox-core/infrastructure/scripts/`
- `bf-os/.aiox-core/infrastructure/integrations/`
- `bf-os/.aiox-core/infrastructure/tools/`
- `bf-os/.aiox-core/infrastructure/contracts/`
- `bf-os/.aiox-core/infrastructure/schemas/`

What lives here:

- tool definitions
- PM adapters
- validation scripts
- migration scripts
- improvement/quality/security utilities
- contracts and compatibility files

Important note:

This directory strongly suggests AIOX is a real framework with internal runtime/validation/tooling structure, not just a set of agent prompts.

### Core runtime/orchestration truth inside AIOX

Path:

- `bf-os/.aiox-core/core/`

Observed major areas:

- `core/orchestration/`
- `core/execution/`
- `core/synapse/`
- `core/quality-gates/`
- `core/permissions/`
- `core/registry/`
- `core/session/`
- `core/context/`
- `core/manifest/`
- `core/ids/`
- `core/memory/`

What this suggests:

- orchestration already exists as a formal concern
- execution already exists as a formal concern
- subagent dispatch, parallel execution, workflow execution, result aggregation, and permissions already exist in some AIOX-native form
- a deep integration spec must read these modules instead of assuming missing features

### Compatibility and provider/IDE parity truth

Path:

- `bf-os/.aiox-core/infrastructure/contracts/compatibility/aiox-4.0.4.yaml`

What it indicates:

- AIOX tracks compatibility/parity across environments like Claude, Gemini, Codex, Cursor, and others
- OpenClaw integration should likely be treated with similar explicit parity thinking

## 5. OpenClaw runtime truth

### Installed OpenClaw agents on this machine

Path:

- `~/.openclaw/agents/`

Observed examples:

- `~/.openclaw/agents/main/`
- `~/.openclaw/agents/dev/`
- `~/.openclaw/agents/architect/`
- `~/.openclaw/agents/qa/`
- `~/.openclaw/agents/dg-cmo/`
- `~/.openclaw/agents/falcon/`
- `~/.openclaw/agents/founder-growth-lead/`
- `~/.openclaw/agents/squad-creator/`

What lives here:

- installed OpenClaw agent directories
- per-agent metadata/config
- per-agent session state/history

Important note:

This is the current source of truth for which OpenClaw agents exist in the host runtime.

### OpenClaw runtime configuration

Path:

- `~/.openclaw/openclaw.json`

What lives here:

- gateway config
- auth profiles
- tool settings
- plugin config
- model defaults
- ACP/plugin toggles when configured

Important note:

This is the operational source of truth for how the host OpenClaw instance is configured.

### OpenClaw workspace

Path:

- `/root/.openclaw/workspace`

What lives here:

- workspace instructions
- memory files
- docs
- integration notes
- mapping docs
- local skills

Important note:

This is the main implementation/documentation surface where the integration layer is currently being designed.

## 6. OpenClaw ↔ AIOX integration truth

### Current mapping document

Path:

- `OPENAIOX_AGENTS.md`

What it does today:

- maps AIOX role handles to BF-OS persona files
- describes the current intended contract for OpenClaw to load AIOX role markdown files

Important note:

This is the current bridge layer, but it is still lightweight and descriptive. It is not yet the full integration spec.

### Current architecture backup and previous docs

Paths:

- `doc-hub/aiox-openclaw-architecture-v1-backup-2026-03-15/`
- `doc-hub/aiox-openclaw-architecture-v1/`

Why this matters:

These are relevant historical/transition docs, but they are no longer the main spec-driven target.

### New spec-driven integration workspace

Path:

- `doc-hub/aiox-openclaw-specs-v1/`

Purpose:

- holds the new spec-driven documentation set for the integration effort
- should become the main documentation source for implementation planning

## 7. Confidence levels and current limitations

Some source-of-truth areas are already high-confidence.

High-confidence:

- AIOX agent definitions live in `bf-os/.aiox-core/development/agents/`
- OpenClaw installed agents live in `~/.openclaw/agents/`
- the current bridge doc is `OPENAIOX_AGENTS.md`
- squads and workflows are real structured assets in BF-OS

Still needs deeper audit:

- which AIOX core modules are actually authoritative for execution behavior vs supportive utilities
- whether manifests or registry files should be treated as more canonical than certain markdown docs in some cases
- how much of OpenClaw's current local agent set is generated from BF-OS versus manually mirrored

## 8. Practical rules for future builders

When working on this integration, follow these rules:

1. Do not guess role behavior if a persona markdown file exists.
2. Do not guess workflow behavior if a workflow YAML exists.
3. Do not guess squad structure if a squad YAML/schema exists.
4. Do not guess runtime capabilities if a core/orchestration or core/execution module exists.
5. Do not guess OpenClaw runtime state if `~/.openclaw/agents/` or `~/.openclaw/openclaw.json` can answer it.
6. Treat `OPENAIOX_AGENTS.md` as a bridge layer, not as the full source of truth for AIOX itself.

## 9. Implications for the next spec step

This source-of-truth map already changes the integration framing.

The problem is not “invent an agent architecture from scratch.”
The problem is “understand the existing AIOX architecture deeply enough to map it faithfully into OpenClaw.”

That is why the next document is `01-aiox-reality-map.md`.
