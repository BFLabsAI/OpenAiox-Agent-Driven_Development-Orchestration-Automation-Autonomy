# Skill Manager Install Batch

## Purpose

Install multiple skills from a JSON manifest using the shared batch installer.

## Execution

Project batch:

```bash
node .aiox-core/infrastructure/scripts/skills-installer/install-batch-project.js --manifest <manifest.json>
```

Global batch:

```bash
node .aiox-core/infrastructure/scripts/skills-installer/install-batch-global.js --manifest <manifest.json>
```

## Manifest shape

```json
{
  "installs": [
    {
      "repo": "https://github.com/vercel-labs/skills",
      "skills": ["find-skills"],
      "scope": "project"
    }
  ]
}
```

## Required checks

- Summarize success and failure per skill
- Highlight any repaired `.claude` or `.agent` links
- Report post-install sync result
