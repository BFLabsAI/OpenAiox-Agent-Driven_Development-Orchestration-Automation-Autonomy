# Skills Installer

Utilities for auditing and distributing shared skills in this BF-OS workspace.

## Commands

Audit current coverage and recommendations:

```bash
node .aiox-core/infrastructure/scripts/skills-installer/audit-skills.js
node .aiox-core/infrastructure/scripts/skills-installer/audit-skills.js --json
```

Distribute specific skills to specific agents:

```bash
node .aiox-core/infrastructure/scripts/skills-installer/distribute-skills.js --skill notebooklm --agents social-media-manager
node .aiox-core/infrastructure/scripts/skills-installer/distribute-skills.js --skills notebooklm,proposal-writer --agents social-media-manager,founder-growth-lead
```

Preview all audit recommendations without editing:

```bash
node .aiox-core/infrastructure/scripts/skills-installer/distribute-skills.js --all-recommended --dry-run
```

## Validation rules

Skills are sourced from:

- `.agents/skills/<skill>/SKILL.md`

Agents are updated only in the canonical source:

- `.aiox-core/development/agents/<agent>.md`

Mirror sync runs after edits unless `--no-sync` is passed.

## Audit behavior

- Recommendations are suggestions only
- Every recommendation is marked `needs_approval`
- `audit-skills.js` never edits agent files

## Distribute behavior

- `distribute-skills.js` edits only `dependencies.tools`
- Existing skill references are left unchanged
- Use `--dry-run` to preview before writing
