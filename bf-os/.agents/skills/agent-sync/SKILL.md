---
name: agent-sync
description: Bidirectional synchronization of agent, skill, MCP, team, and squad configurations between Claude Code and Codex. Ensures that any configuration created or modified in one environment is automatically mirrored to the other. Use when creating agents, modifying skills, or maintaining consistency across coding environments.
allowed-tools: Bash(node scripts/sync-agents.js)
---

# Agent Configuration Sync

Automatically synchronizes AIOX agent definitions from the shared source of truth to mirrored IDE surfaces.

## Purpose

When you create or modify an agent in `.aiox-core/development/agents/`, the canonical source stays in AIOX and the mirrored IDE surfaces should stay aligned. This skill keeps the generated surfaces consistent across Codex, GitHub Agents, and Antigravity.

## What Gets Synced

| Item | Canonical Source | Mirrored Targets |
|------|------------------|------------------|
| **Agents** | `.aiox-core/development/agents/` | `.codex/agents/`, `.github/agents/`, `.antigravity/rules/agents/` |
| **Skills** | `.agents/skills/` | IDE-local symlinks managed by skill installers |

## Commands

### Sync All Agents

```bash
node scripts/sync-agents.js --all
```

Syncs all AIOX agent files from the canonical source to mirrored targets.

### Sync Specific Agent

```bash
node scripts/sync-agents.js --agent dev
```

Syncs a specific agent file from `.aiox-core/development/agents/`.

### Check Sync Status

```bash
node scripts/sync-agents.js --status
```

Shows current drift between the AIOX source agent files and the mirrored IDE outputs.

## Automatic Sync

The canonical sync pipeline for mirrored agent surfaces is the AIOX IDE sync infrastructure in `.aiox-core/infrastructure/scripts/ide-sync/`.

## Conflict Resolution

When a mirrored file diverges from the AIOX source of truth:

| Strategy | Behavior |
|----------|----------|
| `source` (default) | Re-render from `.aiox-core/development/agents/` |
| `status` | Report drift without writing |

## Examples

### Manual Sync After Edit

```bash
# After editing an agent in AIOX source
node .agents/skills/agent-sync/scripts/sync-agents.js --agent my-agent

# Sync all agents
node .agents/skills/agent-sync/scripts/sync-agents.js --all
```

### Check Status

```bash
node .agents/skills/agent-sync/scripts/sync-agents.js --status
```

## Sync Tracking

Sync operations are tracked in:

```
.aiox/sync/agent-config-sync.json
```

This file records:
- Source file and mirror targets
- File hashes for drift detection
- Last sync timestamp per target
- Whether a mirror was created or updated

## Best Practices

1. **Treat `.aiox-core/development/agents/` as canonical**.
2. **Run sync after changing agents** so mirrors do not drift.
3. **Use `--status` in review flows** to verify Codex, GitHub Agents, and Antigravity are current.

## Troubleshooting

### Sync Not Working

1. Verify the source agent exists in `.aiox-core/development/agents/`.
2. Run `node scripts/sync-agents.js --status`.
3. Check `.aiox/sync/agent-config-sync.json` for recorded drift.

### Conflicts

When conflicts occur, the sync system will:
1. Report which mirror diverged from the rendered output.
2. Overwrite the mirror from source on the next sync.

Manually resolve by:
1. Updating the canonical source agent in `.aiox-core/development/agents/`.
2. Re-running `node scripts/sync-agents.js --agent <id>` or `--all`.

### Missing Counterpart

If the target environment directory doesn't exist, the sync system will:
1. Create the directory automatically
2. Render the mirror file in the target format
3. Log the creation
