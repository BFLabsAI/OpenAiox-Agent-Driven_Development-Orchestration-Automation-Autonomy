# Story: Frontend Management Console

## Story ID
STORY-APMS-001.4

## Status
Done

## Objective
Deliver a context-driven management UI for account selection, campaign operations, creative assets, and reports.

## Acceptance Criteria
- [x] Global context switcher (business/account/page/pixel)
- [x] Campaign action UX (draft/pause/resume/status)
- [x] Creative upload/library UX with metadata tags
- [x] Reporting pages with date/account filters and export

## Progress Notes
- Implemented browser management console at `/app` served by `ControlPlaneApi.py`.
- Added context-aware actions for campaigns, creatives, entity sync, reporting and CSV export.
- Added creative upload control and live output panel for operator workflows.
