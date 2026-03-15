---
tools:
  - github-cli
dependencies:
  tasks:
    - create-doc.md
---

# add-tech-doc

Canonical alias for AIOX document creation when the requested output is a technical document.

## Purpose

Preserve compatibility for agents that still reference `add-tech-doc.md` while routing execution to the maintained `create-doc.md` workflow.

## Execution

1. Execute [`create-doc.md`](./create-doc.md).
2. Select the technical document template that matches the requested artifact.
3. Save the resulting document in the canonical project location for that artifact.

## Notes

- This alias exists for framework compatibility during the legacy framework migration to AIOX.
- Prefer referencing `create-doc.md` directly in new work.
