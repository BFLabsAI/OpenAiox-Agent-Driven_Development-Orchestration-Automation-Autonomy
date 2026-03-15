# Demand Generation Control Plane - Phase 1 Plan

## Executive Summary

This plan consolidates the current demand generation stack into a single chat-first control plane that can manage paid media across Meta Ads and Google Ads for 50+ client accounts.

The operating principle is:

1. Keep only platform-level credentials in environment variables.
2. Pull and sync all accessible entities into a central operational database.
3. Resolve "client references" from the database, not from per-client `.env` values.
4. Use chat and UI as control surfaces on top of the same reference layer.

This matches the intended direction you described:

- fixed credentials for access
- synced entity catalog
- client/context selection by reference
- campaigns, actions, and reporting resolved after context selection

The official control surfaces for Phase 1 are:

- Claude Code
- Codex
- OpenClaw

OpenClaw must be treated as a first-class runtime, not just another chat surface. The architecture therefore needs native support for:

- cron-driven sync jobs
- function-based workers
- scheduled report generation
- background action execution
- persisted sync and job state

## Decision

Your proposed model makes sense and is the correct direction.

The key correction is the database choice:

- Do **not** use per-client environment variables beyond root platform credentials.
- Do **not** make MySQL the default unless you have a hard operational reason.
- Use **PostgreSQL as the system of record** for multi-client, multi-platform orchestration.
- Keep existing SQLite in `metaads` only as a temporary adapter/cache during migration if needed.

Why PostgreSQL over MySQL here:

- existing BF-OS patterns already lean toward Postgres/Supabase
- better fit for relational catalogs, JSON metadata, audit logs, and background sync state
- easier future path for RBAC, queues, views, and analytics snapshots
- cleaner shared source of truth across chat, UI, workers, and multiple local/dev environments

## Current State

### What already exists

- `bf-os/.agents/skills/metaads`
  - already supports entity sync, local catalog, control plane API, reports, and campaign actions
  - current implementation still uses local SQLite as v1 operational storage
- `bf-os/.agents/skills/google-ads-scripts`
  - strong guidance/reference skill
  - not yet a true multi-account control plane or sync service
- `bf-os/apps/hub-escala`
  - frontend shell exists
  - not yet the operational orchestrator you need
- `bf-os/docs/stories/epics/epic-autonomous-paid-media-system`
  - strong Meta-first foundation already documented
  - current epic is not yet fully generalized for Google + cross-skill demand gen

### Skills that belong in the long-term operating system

- `bf-os/.agents/skills/metaads`
- `bf-os/.agents/skills/google-ads-scripts`
- `bf-os/.agents/skills/instagram-research`
- `bf-os/.agents/skills/remotion-ads`
- `bf-os/.agents/skills/nano-banana-pro-prompts-recommend-skill`

### Scope split

Phase 1 should focus only on:

- Meta Ads control plane
- Google Ads control plane
- central DB
- reference resolution
- chat-first management operations

The creative/research skills should be integrated later as upstream intelligence and asset generation layers, not as blockers for Phase 1.

## Leadership Split

### `@aiox-master` owns

- architecture
- connector boundaries
- database schema
- sync engine
- chat command grammar
- workflow orchestration
- migration path from current `metaads` SQLite setup
- integration of Meta and Google into one control plane

### `@dg-cmo` owns

- operating model for paid media management
- client context and naming conventions
- reference rules that make sense for operators
- action approval policy
- performance/reporting priorities
- campaign management UX requirements
- phase ordering based on business impact

### Supporting leads

- `paid-media-lead`
  - operational acceptance criteria for campaign actions and optimization workflows
- `marketing-ops-planner`
  - implementation sequencing, runbooks, cross-team dependencies
- `analytics-dashboard-lead`
  - reporting model, KPI snapshots, metrics schema
- `revops-strategist`
  - naming, client taxonomy, pipeline linkage

## Strategic North Star

The target operating model is:

"A chat-native and UI-backed media management system where an operator can ask about any client, select the correct advertising context, inspect performance, and execute approved actions across Meta and Google without manually hunting for account IDs, pages, pixels, or customer IDs."

## Architecture Overview

### 1. Control Plane Core

A shared service layer that exposes:

- context resolution
- entity listing
- sync status
- performance queries
- action execution
- audit trails

This sits behind all primary operator surfaces:

- Claude Code
- Codex
- OpenClaw
- `hub-escala` or successor UI

### 2. Connector Layer

One connector per platform:

- `meta_connector`
- `google_ads_connector`

Each connector must support:

- auth validation
- account discovery
- entity discovery
- performance pull
- action execution
- sync cursors/state

### 3. Reference Resolution Layer

This is the core concept you called "reference".

The operator should be able to say:

- "lista clientes"
- "seleciona itarget"
- "como esta a conta da clinica X?"
- "pausa a campanha Y do cliente Z"

The system resolves:

- client
- platform workspace
- default ad account / customer account
- default page / pixel / conversion action / merchant or MCC scope

No human should need to remember raw IDs during routine work.

### 4. Database Layer

PostgreSQL is the canonical source of truth.

SQLite can continue temporarily inside `metaads` until migration is complete, but the target is one central DB for both platforms.

### 5. Runtime Layer

The runtime must explicitly support both local interactive and scheduled execution:

- chat-driven requests from Claude Code
- chat-driven requests from Codex
- chat-driven and function-driven requests from OpenClaw
- cron-based sync schedules
- queued background jobs for heavy sync/report tasks
- function/webhook entrypoints for operational triggers

OpenClaw-specific expectation:

- sync, report generation, and health checks should be runnable by cron and function entrypoints without relying on a human shell session
- all runtime outputs must persist state in the shared database

### 6. Creative and Research Orbit

These do not block Phase 1, but should plug into the same client reference system later:

- `instagram-research` -> trend and creative input discovery
- `remotion-ads` -> video asset production
- `nano-banana-pro-prompts-recommend-skill` -> image prompt and creative ideation

## Data Model - Phase 1

### Core tables

#### `clients`

- `id`
- `slug`
- `display_name`
- `status`
- `industry`
- `timezone`
- `notes_json`

#### `platform_connections`

Represents the root credential context.

- `id`
- `platform` (`meta`, `google_ads`)
- `connection_name`
- `auth_mode`
- `scopes_json`
- `status`
- `last_validated_at`

#### `client_platform_workspaces`

Represents a client on a platform.

- `id`
- `client_id`
- `platform`
- `external_business_id`
- `external_customer_id`
- `display_name`
- `is_active`
- `metadata_json`

Examples:

- Meta business
- Meta ad account
- Google Ads customer
- Google MCC child account

#### `platform_entities`

Generic synced entities.

- `id`
- `platform`
- `workspace_id`
- `entity_type`
- `external_id`
- `external_parent_id`
- `name`
- `status`
- `is_default`
- `metadata_json`
- `synced_at`

Phase 1 entity types:

- `business`
- `ad_account`
- `page`
- `pixel`
- `campaign`
- `ad_set`
- `ad`
- `creative`
- `google_customer`
- `google_campaign`
- `google_ad_group`
- `google_ad`
- `google_conversion_action`

#### `reference_aliases`

Human-friendly selectors.

- `id`
- `client_id`
- `platform`
- `reference_key`
- `reference_type`
- `target_entity_id`
- `is_primary`

Examples:

- `itarget`
- `itarget-meta`
- `itarget-google`
- `itarget-default-page`
- `itarget-primary-pixel`

#### `sync_jobs`

- `id`
- `platform`
- `workspace_id`
- `sync_type`
- `status`
- `started_at`
- `finished_at`
- `cursor_json`
- `stats_json`
- `error_text`

#### `sync_state`

- `id`
- `platform`
- `workspace_id`
- `entity_type`
- `last_success_at`
- `last_cursor_json`
- `last_full_sync_at`

#### `action_requests`

- `id`
- `platform`
- `workspace_id`
- `target_entity_id`
- `action_type`
- `requested_by`
- `request_source`
- `payload_json`
- `approval_status`
- `execution_status`
- `created_at`
- `executed_at`

#### `action_logs`

- `id`
- `action_request_id`
- `platform`
- `target_external_id`
- `before_json`
- `after_json`
- `result_json`
- `created_at`

#### `metrics_daily`

- `id`
- `platform`
- `workspace_id`
- `entity_type`
- `entity_external_id`
- `date`
- `metrics_json`

This supports fast chat answers without hitting APIs for every question.

#### `daily_reports`

Materialized daily reporting snapshots for chat and BI.

- `id`
- `platform`
- `workspace_id`
- `report_date`
- `report_type`
- `summary_json`
- `dimensions_json`
- `created_at`

This table stores the daily normalized report that operators expect when asking:

- "como foi ontem?"
- "me da o daily da conta X"
- "quais contas pioraram hoje?"

Recommended report types in Phase 1:

- `account_daily_summary`
- `campaign_daily_summary`
- `adset_daily_summary`
- `ad_daily_summary`
- `google_customer_daily_summary`
- `google_campaign_daily_summary`

## Reference Resolution Rules

### Fixed env vars

Environment variables should store only platform/root credentials and infra settings.

They must **not** store one account ID per client.

### References come from DB

After sync, a client can be resolved by:

- slug
- alias
- business name
- ad account name
- customer name

### Default selection

Every client workspace may have:

- one default Meta ad account
- one default Meta page
- one default Meta pixel
- one default Google customer
- one default conversion action set

That allows commands like:

- "mostra performance do cliente X"
- "pausa a campanha principal do cliente X"

without asking for every underlying ID every time.

## Pull-and-Sync Workflows

### Workflow A - Meta full catalog sync

1. Validate root token.
2. Pull accessible businesses and ad accounts.
3. Pull pages and pixels by account/business context.
4. Upsert into `client_platform_workspaces`, `platform_entities`, `reference_aliases`.
5. Record sync metadata and failures.
6. Refresh client defaults and alias mappings if portfolio changed.

### Workflow B - Google full catalog sync

1. Validate MCC/root credentials.
2. Pull accessible customers.
3. Pull conversion actions, campaign inventory, ad groups, ads.
4. Upsert into the same shared schema.
5. Record sync metadata and failures.
6. Refresh client defaults and alias mappings if portfolio changed.

### Workflow B2 - Incremental portfolio refresh

This is the recurring `update-sync` behavior.

Goal:

- detect accounts removed from access
- detect newly available accounts
- detect renamed accounts/pages/pixels/customers
- update references without forcing manual env changes

This workflow is mandatory because the portfolio changes over time, and the chat layer must always answer from current database state rather than stale configuration.

### Workflow C - Context hydration

When operator says "select client X":

1. Resolve `client_id`.
2. Load available workspaces for Meta and Google.
3. Load defaults and aliases.
4. Return a normalized workspace context object.

All normal chat questions about account context should resolve from the database first, not from live platform discovery, unless the user explicitly requests fresh data or the cache is stale.

### Workflow D - Action execution

1. Resolve target from client reference.
2. Validate permissions and guardrails.
3. Build platform-specific action payload.
4. Execute via connector.
5. Persist request + audit log + result.

### Workflow E - Daily reporting snapshot

1. Run scheduled pulls for Meta and Google at the agreed cadence.
2. Build normalized daily summaries by account and campaign layers.
3. Persist results into `metrics_daily` and `daily_reports`.
4. Mark freshness state for chat and BI consumers.
5. Emit alerts for stale or failed report generation.

## Environment Variables

### Shared core

- `CONTROL_PLANE_DB_URL`
- `CONTROL_PLANE_ENV`
- `CONTROL_PLANE_ADMIN_KEY`
- `CONTROL_PLANE_OPERATOR_KEY`
- `CONTROL_PLANE_REQUIRE_AUTH`
- `ENCRYPTION_KEY`
- `SYNC_SCHEDULER_ENABLED`
- `LOG_LEVEL`
- `DEFAULT_TIMEZONE`

### Meta root credentials

- `META_ADS_ACCESS_TOKEN`
- `FACEBOOK_APP_ID`
- `FACEBOOK_APP_SECRET`
- `META_BUSINESS_MANAGER_ID` optional
- `META_SYSTEM_USER_ID` optional

### Google root credentials

- `GOOGLE_ADS_DEVELOPER_TOKEN`
- `GOOGLE_ADS_CLIENT_ID`
- `GOOGLE_ADS_CLIENT_SECRET`
- `GOOGLE_ADS_REFRESH_TOKEN`
- `GOOGLE_ADS_LOGIN_CUSTOMER_ID`
- `GOOGLE_ADS_MANAGER_CUSTOMER_ID` optional alias

### Optional creative/research integrations

- `APIFY_TOKEN`
- `GEMINI_API_KEY`
- `ELEVENLABS_API_KEY`

### Important rule

Client-specific account IDs, page IDs, pixel IDs, customer IDs, and conversion action IDs belong in the database after sync, not in `.env`.

## Recommended Repo Structure

### New control plane home

Use a new shared module under BF-OS, for example:

- `bf-os/apps/paid-media-control-plane`
or
- `bf-os/.aiox-core/paid-media-control-plane`

### Connectors

- `connectors/meta/`
- `connectors/google/`

### Shared services

- `services/reference-resolution/`
- `services/action-execution/`
- `services/sync-orchestrator/`
- `services/reporting/`

### Database

- `db/schema/`
- `db/migrations/`
- `db/seeds/`

## Phase 1 Definition of Done

Phase 1 is complete when an operator can do the following from chat:

1. List clients with active Meta and/or Google connectivity.
2. Select a client by reference.
3. Ask for summary performance for Meta and Google.
4. List campaigns for the selected client.
5. Pause/resume approved campaigns.
6. Trigger pull-and-sync for Meta or Google.
7. See action history and sync health.
8. Retrieve daily reports for Meta and Google from the database.
9. Run the same operational flows from Claude Code, Codex, and OpenClaw.

No direct raw platform ID should be required for standard operator flows.

## Team Plan

### Strategic stream - led by `@dg-cmo`

#### Objectives

- define operator use cases
- define client naming and workspace rules
- define approval model for media actions
- define KPI order of importance

#### Deliverables

- operator command list
- client reference taxonomy
- action approval matrix
- reporting priority matrix

### Technical stream - led by `@aiox-master`

#### Objectives

- unify Meta and Google into one control-plane architecture
- create canonical Postgres schema
- define connector contracts
- implement sync and reference resolution
- formalize multi-surface runtime for Claude Code, Codex, and OpenClaw
- formalize cron/function compatibility for OpenClaw execution

#### Deliverables

- technical architecture
- database schema and migrations
- connector interfaces
- sync orchestration workflows

### Domain stream - led by `paid-media-lead`

#### Deliverables

- campaign action acceptance criteria
- platform-specific operational rules
- validation rules for unsafe actions
- daily report expectations for account and campaign operators

### Ops stream - led by `marketing-ops-planner`

#### Deliverables

- implementation schedule
- rollout checklist
- runbooks for sync, auth, failure, recovery
- cron schedules and function trigger matrix for OpenClaw

## Story Backlog

### Epic A - Foundation

1. Create shared paid-media control-plane architecture doc.
2. Create canonical Postgres schema for clients, workspaces, entities, sync, and actions.
3. Define reference resolution rules and alias strategy.
4. Create shared env contract for Meta + Google root credentials.
5. Define multi-surface runtime contract for Claude Code, Codex, and OpenClaw.

### Epic B - Meta hardening

6. Refactor `metaads` from local-first SQLite assumptions to connector/service boundaries.
7. Build Meta pull-and-sync worker into Postgres.
8. Build Meta incremental update-sync worker.
9. Build Meta reference resolver.
10. Build Meta action executor with audit logs.
11. Build Meta daily report snapshot pipeline.

### Epic C - Google onboarding

12. Convert `google-ads-scripts` from guidance-only skill into operational connector.
13. Build Google pull-and-sync worker into Postgres.
14. Build Google incremental update-sync worker.
15. Build Google reference resolver.
16. Build Google campaign action executor.
17. Build Google daily report snapshot pipeline.

### Epic D - Chat operations

18. Define command grammar for chat-based media management.
19. Add context selection memory in chat.
20. Add standard reporting intents.
21. Add action confirmation flow.
22. Guarantee shared behavior across Claude Code, Codex, and OpenClaw.

### Epic E - UI surface

23. Turn `hub-escala` or successor app into a real control-plane shell.
24. Build client picker and workspace summary.
25. Build sync health and action history views.
26. Build campaign list and campaign action UI.
27. Build daily reports and freshness dashboards.

### Epic F - Phase 2 creative orbit

28. Link `instagram-research` outputs to client references.
29. Link `remotion-ads` assets to creative library.
30. Link `nano-banana` prompt recommendations to creative ideation workflows.

## Workflow Set

### Workflow 1 - Bootstrap platform connectivity

- validate env vars
- validate root credentials
- validate DB connectivity
- register platform connection

### Workflow 2 - Pull and sync

- enumerate accessible accounts
- normalize entities
- upsert catalog
- generate aliases and defaults
- emit sync report
- mark removed/inactive entities without losing history
- refresh account availability for future chat resolution

### Workflow 3 - Client selection

- resolve client
- hydrate active Meta/Google context
- expose defaults and recent actions

### Workflow 4 - Performance inquiry

- use DB snapshots first
- pull fresh API data only if stale or requested
- answer in normalized cross-platform format
- prefer `daily_reports` for standard day-over-day operator questions

### Workflow 5 - Media action

- resolve target
- validate policy
- request approval if spend-impacting
- execute action
- log outcome

### Workflow 6 - Scheduled operations

- cron triggers update-sync jobs
- functions trigger on-demand sync or report rebuild
- health monitors detect stale accounts or failed jobs
- failed work is retryable and fully auditable

## Risks

### Risk 1 - Meta and Google data models diverge

Mitigation:

- shared canonical schema with platform-specific metadata JSON
- shared command grammar, separate connector execution

### Risk 2 - Existing Meta tooling is too SQLite-centric

Mitigation:

- keep SQLite as transition cache only
- move canonical state to Postgres
- migrate in thin slices

### Risk 3 - Client references become messy

Mitigation:

- formal alias rules
- one primary alias per client and platform
- explicit default workspace pointers

### Risk 4 - Unsafe campaign actions in chat

Mitigation:

- role scopes
- account allowlists
- explicit approval requirements
- immutable audit logs

## First Implementation Slice

The fastest path to value is:

1. keep Meta working
2. add central Postgres schema
3. implement Meta sync into Postgres
4. implement client reference resolution
5. implement Meta daily report snapshots
6. expose chat commands for Meta list/select/summary/pause/resume
7. make those commands work consistently in Claude Code, Codex, and OpenClaw
8. add Google connector after the reference layer is stable

This avoids trying to finish the whole demand generation machine before the core operator loop works.

## Recommendation

Do this in two layers:

### Layer 1 - Paid media control plane

Strictly:

- Meta
- Google
- DB
- sync
- references
- chat/UI actions

### Layer 2 - Demand generation creative system

Then plug in:

- research
- ideation
- creative generation
- landing page/video asset workflows

That sequencing is the highest leverage path.

## Immediate Next Tasks

1. Create the canonical Postgres schema and migration plan.
2. Define the unified connector contract for Meta and Google.
3. Refactor current Meta skill docs and scripts to target BF-OS real paths only.
4. Add OpenClaw cron/function runtime requirements to the implementation package.
5. Draft the Google connector implementation story set.
6. Define chat command grammar and context-memory behavior for Phase 1.
7. Define daily report snapshot schema for Meta and Google.
