#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { parseAllAgents } = require('../../../../.aiox-core/infrastructure/scripts/ide-sync/agent-parser');
const codexTransformer = require('../../../../.aiox-core/infrastructure/scripts/ide-sync/transformers/claude-code');
const githubCopilotTransformer = require('../../../../.aiox-core/infrastructure/scripts/ide-sync/transformers/github-copilot');
const antigravityTransformer = require('../../../../.aiox-core/infrastructure/scripts/ide-sync/transformers/antigravity');

const TARGETS = {
  codex: {
    path: '.codex/agents',
    transformer: codexTransformer,
  },
  'github-copilot': {
    path: '.github/agents',
    transformer: githubCopilotTransformer,
  },
  antigravity: {
    path: '.antigravity/rules/agents',
    transformer: antigravityTransformer,
  },
};

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    all: false,
    agent: null,
    status: false,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case '--all':
      case '-a':
        options.all = true;
        break;
      case '--agent':
        options.agent = args[++i];
        break;
      case '--status':
      case '-s':
        options.status = true;
        break;
      case '--dry-run':
      case '-d':
        options.dryRun = true;
        break;
      case '--rules':
      case '-r':
        console.warn('Warning: rules sync is deprecated in AIOX-first mode and is ignored.');
        break;
      case '--force':
      case '-f':
      case '--confirm-direction':
        break;
      case '--expected-source':
        i++;
        break;
      case '--help':
      case '-h':
        options.help = true;
        break;
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!options.status && !options.all && !options.agent) {
    options.all = true;
  }

  return options;
}

function printHelp() {
  console.log(`
Agent Sync - AIOX-first mirror sync

Usage: sync-agents.js [options]

Options:
  --all, -a           Sync all shared AIOX agents to IDE mirrors
  --agent <name>      Sync a specific shared AIOX agent
  --status, -s        Show sync status
  --dry-run, -d       Show what would be written without writing
  --help, -h          Show this help
`);
}

function calculateHash(content) {
  return crypto.createHash('md5').update(content).digest('hex');
}

function findProjectRoot(startDir = __dirname) {
  let current = path.resolve(startDir);

  while (current !== path.dirname(current)) {
    if (fs.existsSync(path.join(current, '.aiox-core'))) {
      return current;
    }
    current = path.dirname(current);
  }

  return process.cwd();
}

function getSyncDbPath(projectRoot) {
  return path.join(projectRoot, '.aiox', 'sync', 'agent-config-sync.json');
}

function loadSyncDb(syncDbPath) {
  try {
    return JSON.parse(fs.readFileSync(syncDbPath, 'utf8'));
  } catch {
    return { lastUpdated: null, records: [] };
  }
}

function saveSyncDb(syncDbPath, db) {
  fs.mkdirSync(path.dirname(syncDbPath), { recursive: true });
  fs.writeFileSync(syncDbPath, JSON.stringify(db, null, 2) + '\n', 'utf8');
}

function parseAgents(projectRoot) {
  const agentsDir = path.join(projectRoot, '.aiox-core', 'development', 'agents');
  return parseAllAgents(agentsDir)
    .filter((agent) => !agent.error)
    .sort((a, b) => a.id.localeCompare(b.id));
}

function renderTargets(agent, projectRoot) {
  return Object.entries(TARGETS).map(([targetName, target]) => {
    const content = target.transformer.transform(agent);
    const filename = target.transformer.getFilename(agent);
    return {
      targetName,
      targetPath: path.join(projectRoot, target.path, filename),
      content,
      hash: calculateHash(content),
    };
  });
}

function syncOneAgent(agent, projectRoot, options, db) {
  const sourcePath = path.join(projectRoot, '.aiox-core', 'development', 'agents', `${agent.id}.md`);
  const outputs = [];

  for (const render of renderTargets(agent, projectRoot)) {
    const exists = fs.existsSync(render.targetPath);
    const currentContent = exists ? fs.readFileSync(render.targetPath, 'utf8') : '';
    const currentHash = exists ? calculateHash(currentContent) : null;
    const action = !exists ? 'create' : currentHash === render.hash ? 'skip' : 'update';

    if (!options.dryRun && action !== 'skip') {
      fs.mkdirSync(path.dirname(render.targetPath), { recursive: true });
      fs.writeFileSync(render.targetPath, render.content, 'utf8');
    }

    db.records.push({
      id: `${agent.id}:${render.targetName}`,
      agentId: agent.id,
      sourcePath,
      targetName: render.targetName,
      targetPath: render.targetPath,
      sourceHash: render.hash,
      targetHash: render.hash,
      syncStatus: action === 'skip' ? 'synced' : options.dryRun ? 'preview' : 'synced',
      lastSync: new Date().toISOString(),
    });

    outputs.push({
      agentId: agent.id,
      targetName: render.targetName,
      action,
    });
  }

  return outputs;
}

function buildStatus(agents, projectRoot) {
  const status = {
    total: 0,
    synced: 0,
    pending: 0,
    byTarget: {},
    drift: [],
  };

  for (const name of Object.keys(TARGETS)) {
    status.byTarget[name] = { total: 0, synced: 0, pending: 0 };
  }

  for (const agent of agents) {
    for (const render of renderTargets(agent, projectRoot)) {
      status.total++;
      status.byTarget[render.targetName].total++;

      const exists = fs.existsSync(render.targetPath);
      const currentContent = exists ? fs.readFileSync(render.targetPath, 'utf8') : '';
      const currentHash = exists ? calculateHash(currentContent) : null;

      if (currentHash === render.hash) {
        status.synced++;
        status.byTarget[render.targetName].synced++;
      } else {
        status.pending++;
        status.byTarget[render.targetName].pending++;
        status.drift.push({
          agentId: agent.id,
          targetName: render.targetName,
          reason: exists ? 'content_drift' : 'missing',
        });
      }
    }
  }

  return status;
}

function printStatus(status) {
  console.log('\nAIOX Agent Sync Status');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`  Total Mirrors: ${status.total}`);
  console.log(`  Synced:        ${status.synced}`);
  console.log(`  Pending:       ${status.pending}`);
  console.log('───────────────────────────────────────────────────────────────');

  for (const [targetName, target] of Object.entries(status.byTarget)) {
    console.log(`  ${targetName}: ${target.synced}/${target.total} synced`);
  }

  if (status.drift.length > 0) {
    console.log('\n  Drift:');
    for (const drift of status.drift.slice(0, 12)) {
      console.log(`    • ${drift.agentId} → ${drift.targetName} (${drift.reason})`);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
}

function printResults(results, dryRun) {
  for (const result of results) {
    if (result.action === 'skip') {
      console.log(`  ⏭️  ${result.agentId} → ${result.targetName} already synced`);
      continue;
    }

    const prefix = dryRun ? 'Would' : 'Did';
    console.log(`  ${prefix} ${result.action}: ${result.agentId} → ${result.targetName}`);
  }
}

function main() {
  const options = parseArgs();

  if (options.help) {
    printHelp();
    return;
  }

  const projectRoot = findProjectRoot();
  const syncDbPath = getSyncDbPath(projectRoot);
  const db = loadSyncDb(syncDbPath);
  db.records = [];
  db.lastUpdated = new Date().toISOString();

  const agents = parseAgents(projectRoot);
  const selectedAgents = options.agent
    ? agents.filter((agent) => agent.id === options.agent.replace(/\.md$/, ''))
    : agents;

  if (options.agent && selectedAgents.length === 0) {
    throw new Error(`Shared AIOX agent not found: ${options.agent}`);
  }

  if (options.status) {
    printStatus(buildStatus(selectedAgents, projectRoot));
    return;
  }

  console.log('\nAIOX Agent Sync');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`  Source: .aiox-core/development/agents (${selectedAgents.length} agent(s))`);
  console.log(`  Mode:   ${options.dryRun ? 'dry-run' : 'write'}`);
  console.log('═══════════════════════════════════════════════════════════════\n');

  const results = [];
  for (const agent of selectedAgents) {
    results.push(...syncOneAgent(agent, projectRoot, options, db));
  }

  if (!options.dryRun) {
    saveSyncDb(syncDbPath, db);
  }

  printResults(results, options.dryRun);
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
