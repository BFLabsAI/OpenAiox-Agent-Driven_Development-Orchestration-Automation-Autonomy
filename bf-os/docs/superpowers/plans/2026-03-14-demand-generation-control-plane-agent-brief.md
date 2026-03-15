# Demand Generation Control Plane - Agent Execution Brief

## Purpose

This brief translates the Phase 1 plan into immediate execution lanes aligned to the operating intent of:

- `@aiox-master`
- `@dg-cmo`
- `@paid-media-lead`
- `@marketing-ops-planner`

It is written to accelerate implementation, not to restate strategy.

## Shared Goal

Ship a Phase 1 control plane that lets operators manage Meta Ads and Google Ads for many clients from:

- Claude Code
- Codex
- OpenClaw

with:

- root credentials in env
- references and account context in Postgres
- update-sync jobs
- daily reporting snapshots
- auditable actions

## `@aiox-master` Workstream

### Mandate

Design and standardize the core platform architecture so Meta and Google become first-class connectors behind one shared control plane.

### Immediate deliverables

1. Canonical Postgres schema.
2. Connector contract for Meta and Google.
3. Reference resolution service contract.
4. Runtime contract for Claude Code, Codex, and OpenClaw.
5. Migration plan from current Meta SQLite assumptions.

### Acceptance criteria

- no client-specific IDs required in `.env`
- platform entities normalized into shared tables
- connector boundary isolates platform specifics
- OpenClaw cron/functions can invoke the same services as chat

## `@dg-cmo` Workstream

### Mandate

Define how operators, media managers, and leadership should think about client references, actions, and reporting priorities.

### Immediate deliverables

1. Client naming and alias conventions.
2. Default workspace rules per client.
3. Approval policy for high-risk media actions.
4. Priority reporting questions for daily operator usage.

### Acceptance criteria

- an operator can say "cliente X" and consistently resolve the same workspace
- daily summaries answer the highest-value operational questions first
- action approval rules are clear enough to encode technically

## `@paid-media-lead` Workstream

### Mandate

Define what "correct" media management looks like operationally for Meta and Google.

### Immediate deliverables

1. Campaign action rulebook.
2. Safe action matrix.
3. Required daily report dimensions.
4. Platform-specific defaults for campaign and account views.

### Acceptance criteria

- pause/resume/status/report flows are unambiguous
- account-level and campaign-level daily views match real operator expectations
- write actions have policy guardrails by platform

## `@marketing-ops-planner` Workstream

### Mandate

Convert architecture into shippable phases, job schedules, and execution order.

### Immediate deliverables

1. Sequenced implementation roadmap.
2. Cron and function trigger matrix for OpenClaw.
3. Delivery dependencies across Meta and Google tracks.
4. Rollout and rollback checklist.

### Acceptance criteria

- every deliverable has owner and dependency
- OpenClaw scheduled jobs are part of the initial implementation plan
- pilot path is explicit and low-risk

## First Build Queue

### Queue A - Foundation

1. Create Postgres schema and migration files.
2. Create reference resolution service.
3. Create sync job registry and sync state model.

### Queue B - Meta

4. Refactor `metaads` into connector + service layers.
5. Write Meta full sync.
6. Write Meta update-sync.
7. Write Meta daily report snapshot job.

### Queue C - Google

8. Define Google connector contract.
9. Implement Google account discovery and sync.
10. Implement Google daily report snapshot job.

### Queue D - Surfaces

11. Define shared chat command grammar.
12. Implement shared context memory.
13. Expose same operations to OpenClaw cron/functions.
14. Wire UI shell to shared service contracts.

## Immediate Story Candidates

1. Story: Canonical Postgres schema for multi-client paid media control plane
2. Story: Reference resolution and alias service for client/workspace selection
3. Story: Meta full sync and update-sync into Postgres
4. Story: Meta daily reporting snapshot pipeline
5. Story: OpenClaw cron/function runtime integration for control plane jobs
6. Story: Google Ads connector bootstrap and customer catalog sync
7. Story: Shared chat command grammar across Claude Code, Codex, and OpenClaw

## Delivery Sequence

1. Foundation first.
2. Meta first on top of foundation.
3. Daily snapshots before broad action automation.
4. Google second once references are stable.
5. Creative/research integrations only after the operator loop works.

