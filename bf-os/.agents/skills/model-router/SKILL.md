---
name: model-router
description: Automatic model routing for AIOX tasks based on task complexity (Claude Code ONLY). When using Claude Code, it recommends Kimi, GLM-5, or GLM-4.7-Flash based on task complexity. When using Codex, this skill is bypassed and Codex uses its native models. Use when executing tasks in Claude Code that specify model requirements in autoClaude or task frontmatter.
allowed-tools: Bash(node scripts/route-model.js)
---

# Model Router for AIOX

Automatically routes AIOX tasks to the appropriate model based on complexity or explicit configuration.

## Environment Detection

The model router only applies when running in Claude Code. When running in Codex, the router is bypassed and Codex uses its native model behavior.

| Environment | Behavior |
|-------------|----------|
| **Claude Code** | Recommends Kimi, GLM-5, or GLM-4.7-Flash based on task complexity |
| **Codex** | Skips routing and reports that Codex remains native |

## Model Mapping

| Complexity | Model | Provider | Best For |
|------------|-------|----------|----------|
| `complex` | `kimi-for-coding` | Kimi | Architecture, complex coding, migration, security reviews |
| `standard` | `glm-5` | GLM | Dev tasks, debugging, validation |
| `simple` | `glm-4.7-flash` | GLM | Search, validation, health checks |

## Usage

### Route by Complexity

```bash
node scripts/route-model.js --complexity complex
node scripts/route-model.js --complexity standard
node scripts/route-model.js --complexity simple
```

### Route by Explicit Model

```bash
node scripts/route-model.js --model kimi-for-coding
node scripts/route-model.js --model glm-5
node scripts/route-model.js --model glm-4.7-flash
```

### Route by Task Path

```bash
node scripts/route-model.js --task dev-develop-story.md
node scripts/route-model.js --task spec-assess-complexity.md
```

### Dry Run

```bash
node scripts/route-model.js --task dev-develop-story.md --dry-run
```

## Task Configuration

Add to task YAML frontmatter or autoClaude section:

```yaml
autoClaude:
  version: "3.0"
  complexity: "complex"  # or "standard", "simple"
```

## Programmatic Usage

```javascript
const { execSync } = require('child_process');

const decision = execSync(
  'node .agents/skills/model-router/scripts/route-model.js --task dev-develop-story --dry-run',
  { encoding: 'utf8' }
);

console.log(decision);
```

## Complexity Detection

The router detects complexity from:

1. Explicit CLI flags
2. Task `autoClaude.complexity`
3. Task `complexity` frontmatter
4. AIOX `TaskComplexityClassifier`
5. Agent overrides for `architect` and `aiox-master`
