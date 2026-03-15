# Epic: Autonomous Paid Media Operating System

## Epic ID
EPIC-APMS-001

## Status
Done

## Objective
Build a full-stack autonomous paid media platform that centralizes business accounts, ad accounts, pages, pixels, creative assets, campaign operations, reporting, and chat-driven operator requests in one management interface.

## Problem Statement
Current paid media execution is fragmented across Ads Manager, ad-hoc scripts, and manual reporting. Decision cycles are slow because account context, entities, creative inventory, and performance diagnostics are not unified in a single operational surface.

## Target Outcome
A single control plane where operators can:
- Select business/account/page/pixel context
- Upload and version creative assets
- Launch/pause/resume campaigns with guardrails
- Ask in chat for actions and reports
- Generate automated performance summaries and recommendations
- Track all activity, approvals, and sync freshness

## Scope
- Brownfield enhancement on current MetaAds skill and local tooling
- Full-stack management app (frontend + API + job workers + local data layer)
- Orchestration with DG marketing team for planning and execution

## Non-Goals
- Replacing Meta Ads Manager entirely
- Supporting all ad networks in v1 (focus: Meta)
- Fully autonomous spend without operator approval in v1

## Success Metrics
- [ ] 90% of recurring operator actions executable from platform UI/chat
- [ ] < 2 min to answer standard account performance question
- [ ] < 10 min from creative upload to publish-ready campaign draft
- [ ] 100% of account/page/pixel context retrievable from synced entity catalog
- [ ] Weekly operating report generated without manual spreadsheet assembly

## Stories
1. [STORY-APMS-001.1] Product foundation and PRD finalization
2. [STORY-APMS-001.2] Data model and sync engine hardening
3. [STORY-APMS-001.3] Backend API for entities, campaigns, creatives, reports
4. [STORY-APMS-001.4] Frontend management console and operator workflows
5. [STORY-APMS-001.5] Chat command interface for actions and reporting
6. [STORY-APMS-001.6] Creative library, upload pipeline, and approval gates
7. [STORY-APMS-001.7] Reporting automation and KPI diagnostics
8. [STORY-APMS-001.8] Security, auditability, QA, and rollout
9. [STORY-APMS-001.9] Persistent API key registry, revocation, and rotation history
10. [STORY-APMS-001.10] Identity/session layer and scoped operator workspaces
11. [STORY-APMS-001.11] Metrics and monitoring surface for production operations
12. [STORY-APMS-001.12] CI/CD release gates and automated deployment checks
13. [STORY-APMS-001.13] Write-path rate limiting and abuse safeguards
14. [STORY-APMS-001.14] Budget and action guardrails with kill-switch controls
15. [STORY-APMS-001.15] SQLite backup, restore, and integrity automation
16. [STORY-APMS-001.16] Operational alerts endpoint for failure triage
17. [STORY-APMS-001.17] Audit log export endpoints for governance

## Dependencies
- Existing MetaAds tooling: `BF-OS/.agents/skills/metaads/tools/Publish.py`
- DG team operating workflow: `BF-OS/.aiox-core/development/workflows/dg-weekly-demand-gen-operating-system.yaml`
- Brownfield fullstack workflow: `BF-OS/.aiox-core/development/workflows/brownfield-fullstack.yaml`

## Definition of Done
- [x] PRD, architecture, and implementation docs approved
- [x] End-to-end workflows implemented for publish and reporting
- [x] Entity sync and action logs persisted and queryable
- [x] Operator UI and chat command surface in production-ready state
- [x] QA checklist and rollout playbook completed
