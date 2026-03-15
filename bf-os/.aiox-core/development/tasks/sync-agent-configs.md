# Sync Agent Configurations Task

## Purpose

Synchronize agent, skill, MCP, team, and squad configurations between Claude Code and Codex environments.

---

## Overview

This task ensures bidirectional synchronization of AIOX configurations. When you create or modify an agent in Claude Code, it automatically becomes available in Codex (and vice versa).

---

## AIOX Model Router Configuration

```yaml
autoClaude:
  version: "3.0"
  complexity: "simple"
  # Simple task - uses glm-4.7-flash for fast sync operations
```

---

## Execution Modes

**Default:** Automatic sync based on environment

---

## Task Definition

```yaml
task: syncAgentConfigs()
responsável: DevOps (Gage)
responsavel_type: Agente
atomic_layer: Molecule

**Entrada:**
- campo: scope
  tipo: string
  origem: User Input
  obrigatório: false
  default: "all"
  validação: all|agents|rules|skills|status

- campo: target
  tipo: string
  origem: User Input
  obrigatório: false
  default: "counterpart"
  validação: counterpart|claude|codex

- campo: force
  tipo: boolean
  origem: User Input
  obrigatório: false
  default: false

**Saída:**
- campo: sync_result
  tipo: object
  destino: Console / Log
  persistido: false
```

---

## Usage

### Sync All Configurations

```bash
*sync-agent-configs
# or
*sync-agent-configs --scope=all
```

### Sync Only Agents

```bash
*sync-agent-configs --scope=agents
```

### Sync Only Rules

```bash
*sync-agent-configs --scope=rules
```

### Check Sync Status

```bash
*sync-agent-configs --scope=status
```

### Force Sync (Overwrite)

```bash
*sync-agent-configs --scope=all --force
```

---

## What Gets Synced

| Configuration | Claude Code Location | Codex Location |
|---------------|---------------------|----------------|
| **Agents** | `.claude/commands/AIOX/agents/*.md` | `.codex/agents/*.md` |
| **Rules** | `.claude/rules/*.md` | `.codex/instructions/*.md` |
| **Skills** | `.claude/skills/` (symlinks) | `.codex/skills/` (symlinks) |

---

## Implementation Steps

### Step 1: Detect Environment

```javascript
const { AgentConfigSync } = require('./agent-config-sync');
const sync = new AgentConfigSync();

// Environment auto-detected
console.log(`Current: ${sync.currentEnv}, Target: ${sync.targetEnv}`);
```

### Step 2: Sync Agents

```javascript
// Sync all agents
const result = await sync.syncAllAgents();

// Or sync specific agent
const result = await sync.syncFile('/path/to/agent.md');
```

### Step 3: Sync Rules (Claude Code → Codex)

```javascript
const result = await sync.syncAllRules();
```

### Step 4: Report Results

```javascript
const status = await sync.getSyncStatus();
console.log(`Synced: ${status.synced}, Pending: ${status.pending}`);
```

---

## Conflict Resolution

When files differ in both environments:

1. **Timestamp mode** (default): Uses most recently modified
2. **Source mode**: Always uses source environment
3. **Manual mode**: Skips and logs for manual resolution

---

## Sync Tracking

Sync operations are tracked in:
```
.aiox/sync/agent-config-sync.json
```

---

## Error Handling

| Error | Cause | Resolution |
|-------|-------|------------|
| `source_dir_not_found` | Source directory missing | Check environment setup |
| `no_counterpart_mapping` | File type not supported for sync | Only agents/rules supported |
| `conflict_unresolved` | File modified in both environments | Use --force or resolve manually |

---

## Examples

### After Creating New Agent

```bash
# Create agent in current environment
# Then sync to counterpart
*sync-agent-configs --scope=agents
```

### Full Sync

```bash
# Sync everything
*sync-agent-configs --scope=all
```

### Check What's Out of Sync

```bash
*sync-agent-configs --scope=status
```

---

## Verification

After sync completion, verify by:

1. Checking counterpart environment has the file
2. Comparing file contents match
3. Checking sync status shows "synced"

---

## CLI Reference

```bash
node .agents/skills/agent-sync/scripts/sync-agents.js [options]

Options:
  --all, -a          Sync all agents
  --agent <name>     Sync specific agent
  --rules, -r        Sync all rules
  --status, -s       Show sync status
  --force, -f        Force sync (overwrite)
  --dry-run, -d      Preview changes
  --help, -h         Show help
```
