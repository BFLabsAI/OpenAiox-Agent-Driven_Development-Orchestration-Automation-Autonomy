---
tools:
  - git
dependencies:
  tasks:
    - po-manage-story-backlog.md
---

# manage-story-backlog

Canonical alias for the Product Owner backlog workflow.

## Purpose

Preserve compatibility for agents that still reference `manage-story-backlog.md` while routing execution to the maintained `po-manage-story-backlog.md` task.

## Execution

1. Execute [`po-manage-story-backlog.md`](./po-manage-story-backlog.md).
2. Apply the requested backlog operation using the configured backlog location.
3. Record any resulting status changes in the associated story artifacts.

## Notes

- This alias is maintained for framework continuity during migration.
- Prefer `po-manage-story-backlog.md` in new dependencies.
