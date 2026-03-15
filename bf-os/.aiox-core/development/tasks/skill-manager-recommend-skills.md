# Skill Manager Recommend Skills

## Purpose

Use the shared audit utility to identify likely skill references that are missing from current agent instructions.

## Execution

```bash
node .aiox-core/infrastructure/scripts/skills-installer/audit-skills.js
```

## Review standard

- Treat recommendations as suggestions, not automatic edits
- Prefer skills already installed in `.agents/skills`
- Only propose references that fit the agent's current role and `whenToUse`
- Mark each recommendation as `needs_approval`
- Wait for user approval before proposing any patch
