# Skill Manager Install Skill

## Purpose

Install one or more third-party skills from a repository and guarantee the project-level shared targets when scope is `project`.

## Execution

Project install:

```bash
node .aiox-core/infrastructure/scripts/skills-installer/install-batch-project.js --repo <repo-url> --skill <skill-name>
```

Global install:

```bash
node .aiox-core/infrastructure/scripts/skills-installer/install-batch-global.js --repo <repo-url> --skill <skill-name>
```

Multiple skills from one repo:

```bash
node .aiox-core/infrastructure/scripts/skills-installer/install-batch-project.js --repo <repo-url> --skills skill-a,skill-b
```

## Required checks

- Confirm `.agents/skills/<skill>/SKILL.md` exists for project scope
- Confirm `.claude/skills/<skill>` exists for project scope
- Confirm `.agent/skills/<skill>` exists for project scope
- Confirm post-install sync ran successfully unless explicitly disabled
