#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const {
  TaskComplexityClassifier,
} = require('../../../../.aiox-core/core/orchestration/task-complexity-classifier');

const MODELS = {
  simple: {
    model: 'glm-4.7-flash',
    provider: 'glm',
    displayName: 'GLM-4.7-Flash',
    claudeCommand: '/model glm, glm-4.7-flash',
    costTier: 'low',
  },
  standard: {
    model: 'glm-5',
    provider: 'glm',
    displayName: 'GLM-5',
    claudeCommand: '/model glm, glm-5',
    costTier: 'balanced',
  },
  complex: {
    model: 'kimi-for-coding',
    provider: 'kimi',
    displayName: 'Kimi for Coding',
    claudeCommand: '/model kimi, kimi-for-coding',
    costTier: 'high',
  },
};

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    complexity: null,
    model: null,
    task: null,
    agent: null,
    dryRun: false,
    help: false,
    stats: false,
    router: null,
    provider: null,
    showConfig: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case '--complexity':
      case '-c':
        options.complexity = args[++i];
        break;
      case '--model':
      case '-m':
        options.model = args[++i];
        break;
      case '--task':
      case '-t':
        options.task = args[++i];
        break;
      case '--agent':
      case '-a':
        options.agent = args[++i];
        break;
      case '--dry-run':
      case '-d':
        options.dryRun = true;
        break;
      case '--stats':
      case '-s':
        options.stats = true;
        break;
      case '--router':
        options.router = args[++i];
        break;
      case '--provider':
        options.provider = args[++i];
        break;
      case '--show-config':
        options.showConfig = true;
        break;
      case '--help':
      case '-h':
        options.help = true;
        break;
      default:
        if (!options.task && !arg.startsWith('-')) {
          options.task = arg;
        }
    }
  }

  return options;
}

function detectEnvironment() {
  const forced = String(process.env.AIOX_ENV || '').toLowerCase().trim();
  if (forced) return forced;
  if (process.env.CLAUDECODE || process.env.CLAUDE_CODE || process.env.CLAUDE_CLI) return 'claude';
  if (process.env.CODEX_ENV || process.env.CODEX_SESSION || process.env.COPILOT_ENV || process.env.GITHUB_COPILOT) {
    return 'codex';
  }
  return 'unknown';
}

function normalizeComplexity(value) {
  if (!value) return null;
  const normalized = String(value).toLowerCase();
  if (normalized === 'medium') return 'standard';
  if (normalized === 'high') return 'complex';
  if (normalized === 'low') return 'simple';
  if (normalized === 'simple' || normalized === 'standard' || normalized === 'complex') return normalized;
  return null;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  try {
    return yaml.load(match[1]) || {};
  } catch {
    return {};
  }
}

function loadTask(taskPath) {
  if (!taskPath) return null;

  const candidates = [
    taskPath,
    path.join(process.cwd(), '.aiox-core', 'development', 'tasks', `${taskPath}.md`),
    path.join(process.cwd(), '.aiox-core', 'development', 'tasks', taskPath),
  ];

  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    const content = fs.readFileSync(candidate, 'utf8');
    const parsed = parseFrontmatter(content);
    const titleMatch = content.match(/^#\s+(.+)$/m);
    return {
      name: path.basename(candidate, path.extname(candidate)),
      path: candidate,
      title: parsed.title || titleMatch?.[1] || '',
      description: parsed.description || '',
      complexity: parsed.autoClaude?.complexity || parsed.complexity || null,
      content,
    };
  }

  return null;
}

function classifyTask(task, agent) {
  const explicit = normalizeComplexity(task?.complexity);
  if (explicit) {
    return {
      complexity: explicit,
      reason: 'task_configuration',
      details: `Task declares complexity=${explicit}`,
    };
  }

  if (agent === 'architect' || agent === 'aiox-master') {
    return {
      complexity: 'complex',
      reason: 'agent_override',
      details: `Agent ${agent} defaults to complex routing`,
    };
  }

  const classifier = new TaskComplexityClassifier();
  const result = classifier.classify({
    description: task?.description || task?.title || task?.content || '',
    files: [],
    acceptanceCriteria: [],
  });

  return {
    complexity: result.level === 'medium' ? 'standard' : result.level,
    reason: 'heuristic_classification',
    details: `Classifier confidence ${(result.confidence * 100).toFixed(0)}%`,
  };
}

function selectModel(options, task) {
  if (options.model) {
    const matched = Object.values(MODELS).find((entry) => entry.model === options.model);
    if (!matched) throw new Error(`Unknown model: ${options.model}`);
    return { ...matched, complexity: 'explicit', reason: 'explicit_model' };
  }

  const chosen = normalizeComplexity(options.complexity)
    ? {
        complexity: normalizeComplexity(options.complexity),
        reason: 'explicit_complexity',
        details: `CLI flag --complexity=${normalizeComplexity(options.complexity)}`,
      }
    : classifyTask(task, options.agent);

  return { ...MODELS[chosen.complexity], complexity: chosen.complexity, reason: chosen.reason, details: chosen.details };
}

function printHelp() {
  console.log(`
Model Router - AIOX task routing helper

Usage: route-model.js [options]

Options:
  -c, --complexity <level>   Set complexity: simple, standard, complex
  -m, --model <model>        Set explicit model: kimi-for-coding, glm-5, glm-4.7-flash
  -t, --task <path>          Load task from file or AIOX task id
  -a, --agent <name>         Specify agent id
  -d, --dry-run              Print decision only
  -s, --stats                Print model mapping summary
  --router <on|off>          Accepted for compatibility, reported only
  --provider <auto|glm|kimi> Accepted for compatibility, reported only
  --show-config              Show active routing defaults
  -h, --help                 Show this help
`);
}

function printDecision(selection, options, environment) {
  if (environment === 'codex') {
    console.log('\n📋 Model Routing Decision');
    console.log('═══════════════════════════════════════════════════════════════');
    console.log(`  Task:        ${options.task || options.complexity || 'N/A'}`);
    console.log(`  Agent:       ${options.agent || 'auto-detect'}`);
    console.log('  Model:       Codex native');
    console.log('  Reason:      routing skipped in Codex');
    console.log('═══════════════════════════════════════════════════════════════');
    return;
  }

  console.log('\n📋 Model Routing Decision');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`  Task:        ${options.task || options.complexity || 'N/A'}`);
  console.log(`  Agent:       ${options.agent || 'auto-detect'}`);
  console.log(`  Complexity:  ${selection.complexity}`);
  console.log(`  Model:       ${selection.displayName}`);
  console.log(`  Provider:    ${selection.provider}`);
  console.log(`  Cost Tier:   ${selection.costTier}`);
  console.log(`  Reason:      ${selection.reason}`);
  if (selection.details) console.log(`  Details:     ${selection.details}`);
  console.log('───────────────────────────────────────────────────────────────');
  console.log(`  Command:     ${selection.claudeCommand}`);
  if (options.provider) console.log(`  Provider Override Request: ${options.provider} (informational only)`);
  if (options.router) console.log(`  Router Toggle Request:     ${options.router} (informational only)`);
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(options.dryRun
    ? '\n⚠️  Dry run mode - no model switch executed'
    : '\nℹ️  No automatic model switch executed; run the command above inside Claude if needed.');
}

function main() {
  const options = parseArgs();
  const environment = detectEnvironment();

  if (options.help) {
    printHelp();
    return;
  }

  if (options.stats) {
    console.log('simple -> glm-4.7-flash\nstandard -> glm-5\ncomplex -> kimi-for-coding');
    return;
  }

  if (options.showConfig) {
    console.log(`environment=${environment}\nsource=.aiox-core/development/tasks\ncodex=bypass\nclaude=print-command`);
    return;
  }

  if (environment === 'codex') {
    printDecision(null, options, environment);
    return;
  }

  const task = loadTask(options.task);
  const selection = selectModel(options, task);
  printDecision(selection, options, environment);
}

try {
  main();
} catch (error) {
  console.error(`❌ ${error.message}`);
  process.exit(1);
}
