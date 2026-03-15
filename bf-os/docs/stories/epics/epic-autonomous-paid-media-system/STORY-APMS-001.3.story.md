# Story: Backend API for Operations

## Story ID
STORY-APMS-001.3

## Status
Done

## Objective
Expose stable API endpoints for entities, campaigns, creatives, and reports.

## Acceptance Criteria
- [x] CRUD/list APIs for core entities implemented
- [x] Campaign action endpoints call adapter layer with audit logging
- [x] Input validation and error contracts documented
- [x] API smoke tests for critical endpoints pass

## Progress Notes
- Implemented local control-plane HTTP API over entity and operations catalog.
- Added campaign and creative sync/list endpoints and campaign pause/resume action endpoints.
- Added report endpoints (`/reports/summary`, `/reports/campaigns`) and operator command endpoint.
- Added browser management UI route (`/app`) for context-driven execution.
