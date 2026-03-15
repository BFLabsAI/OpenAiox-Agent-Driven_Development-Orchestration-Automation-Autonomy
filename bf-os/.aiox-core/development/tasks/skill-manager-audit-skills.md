# Skill Manager Audit Skills

## Purpose

Audit installed shared skills and show which agents currently reference them.

## Execution

```bash
node .aiox-core/infrastructure/scripts/skills-installer/audit-skills.js
```

JSON output:

```bash
node .aiox-core/infrastructure/scripts/skills-installer/audit-skills.js --json
```

## Expected output

- Installed skill count
- Agent count
- Coverage by skill
- Candidate recommendations by agent
- Recommendation status must stay `needs_approval`
- No automatic edits
