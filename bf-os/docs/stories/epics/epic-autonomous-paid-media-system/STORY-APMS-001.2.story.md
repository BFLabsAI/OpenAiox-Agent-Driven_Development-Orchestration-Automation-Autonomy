# Story: Data Model and Sync Engine Hardening

## Story ID
STORY-APMS-001.2

## Status
Done

## Objective
Implement robust entity storage and sync orchestration for businesses/ad accounts/pages/pixels plus operational entities.

## Acceptance Criteria
- [x] Schema covers entities + relationships + sync state
- [x] Sync command supports incremental and bounded runs
- [x] Sync failures are observable with actionable messages
- [x] DB summary and freshness checks exposed via CLI/API

## Progress Notes
- Added/validated SQLite entity catalog and operational tables (`campaigns`, `creatives`, `action_logs`).
- Added bounded sync controls (`--pixel-account-limit`, `--campaign-account-limit`, `--skip-pages`, `--skip-pixels`).
- Added local control plane API with health, summary, entities, logs, and sync/campaign endpoints.
