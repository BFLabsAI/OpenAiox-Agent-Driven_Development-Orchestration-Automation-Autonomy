# Architecture Documentation: EPIC-APMS-001

## System Overview
APMS uses a modular brownfield architecture that extends existing MetaAds scripts into a service-oriented control plane.

## High-Level Components
1. Frontend Console (web)
- Workspace context selector (business/account/page/pixel)
- Campaign operations dashboard
- Creative library
- Reports and diagnostics
- Embedded operator chat panel

2. Backend API
- Entity service (catalog read/write)
- Campaign action service (publish/pause/resume/status)
- Creative service (upload/index/version)
- Reporting service (summary/trends/exports)
- Audit service

3. Sync and Jobs
- Entity sync worker (Meta -> local DB)
- Metrics sync/report jobs
- Notification hooks for failures and stale data

4. Data Layer
- Primary local operational DB (SQLite for v1)
- Tables: businesses, ad_accounts, pages, pixels, creatives, campaigns, action_logs, sync_state

5. Integrations
- Meta Graph/Marketing API
- Existing `Publish.py` and `Analytics.py` capabilities as adapter layer

## Data Flow
1. Sync worker pulls entities and updates catalog
2. Operator selects context in UI/chat
3. Backend resolves requests using DB first, API when required
4. Actions executed through adapter layer with retry and audit logging
5. Reporting jobs aggregate metrics and publish summaries

## Security Model
- Secrets only from `.env` or secret manager
- Role-based action policies (viewer/operator/approver)
- Approval requirement for spend-impacting transitions
- Immutable action logs for audit

## Scalability Strategy
- v1 single-node local-first
- v2 optional PostgreSQL migration path
- Worker separation for sync/reporting to isolate long-running tasks

## Key Technical Decisions
- SQLite in v1 for fastest delivery and minimal ops
- API-first backend boundary to keep UI/chat decoupled
- DB-first entity reads to reduce repeated Meta API list calls
