# Story: SQLite Backup and Recovery Automation

## Story ID
STORY-APMS-001.15

## Status
Done

## Objective
Provide repeatable backup/restore/integrity checks for the local SQLite catalog and control-plane state.

## Acceptance Criteria
- [x] Backup script creates timestamped snapshots
- [x] Restore script restores from chosen snapshot path
- [x] Integrity check script validates DB health (`PRAGMA quick_check`)
- [x] Ops docs include backup/restore usage

## Implementation Notes (2026-02-22)
- Added scripts in `tools/`:
  - `db_backup.sh`
  - `db_restore.sh`
  - `db_integrity_check.sh`
- Integrated DB integrity check into `release_gate.sh`.
- Updated ops/setup/skill docs with backup and restore usage.
