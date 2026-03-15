# Implementation Plan: EPIC-APMS-001

## Phase 1: Planning and Control Surfaces
- Finalize PRD and architecture
- Define API contracts and domain model
- Define UI IA and chat command grammar

## Phase 2: Data Foundation
- Extend SQLite schema for full operations
- Add robust sync commands and scheduling
- Add sync status/health endpoints

## Phase 3: Backend Services
- Implement API endpoints:
  - `/entities/businesses`
  - `/entities/ad-accounts`
  - `/entities/pages`
  - `/entities/pixels`
  - `/campaigns/*`
  - `/creatives/*`
  - `/reports/*`
- Add audit trail for each write action

## Phase 4: Frontend Console
- Build context-aware dashboard shell
- Build campaign management pages
- Build creative upload and library pages
- Build reports view with period/account filters

## Phase 5: Chat Operator Interface
- Build command parser and intent routing
- Add action confirmation prompts for critical operations
- Add structured report responses + links to UI pages

## Phase 6: QA and Rollout
- Scenario tests for publish/pause/resume/report
- Permission and safety validation
- Pilot rollout on selected accounts
- Document runbook and rollback

## Risks and Mitigations
- API rate limits: retry + backoff + DB cache
- Data drift: scheduled sync + manual override sync
- Unsafe automation: mandatory approval gates for activation/budget-impact actions

## Delivery Artifacts
- Story set with acceptance criteria
- API and DB migration docs
- UI walkthrough
- QA evidence
- Go-live checklist
