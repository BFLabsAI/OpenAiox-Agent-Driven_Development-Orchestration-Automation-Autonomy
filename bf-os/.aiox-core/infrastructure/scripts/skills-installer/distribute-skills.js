#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const {
  findProjectRoot,
  listAgentFiles,
  parseAgentMetadata,
} = require('./common');
const { buildReport } = require('./audit-skills');

function parseArgs(argv = process.argv.slice(2)) {
  const options = {
    skills: [],
    agents: [],
    allRecommended: false,
    sync: true,
    dryRun: false,
    json: false,
    help: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    switch (arg) {
      case '--skill':
        options.skills.push(argv[index + 1]);
        index += 1;
        break;
      case '--skills':
        options.skills.push(...String(argv[index + 1] || '').split(',').map(v => v.trim()).filter(Boolean));
        index += 1;
        break;
      case '--agent':
        options.agents.push(argv[index + 1]);
        index += 1;
        break;
      case '--agents':
        options.agents.push(...String(argv[index + 1] || '').split(',').map(v => v.trim()).filter(Boolean));
        index += 1;
        break;
      case '--all-recommended':
        options.allRecommended = true;
        break;
      case '--no-sync':
        options.sync = false;
        break;
      case '--dry-run':
        options.dryRun = true;
        break;
      case '--json':
        options.json = true;
        break;
      case '--help':
      case '-h':
        options.help = true;
        break;
      default:
        if (arg.startsWith('--')) {
          throw new Error(`Unknown argument: ${arg}`);
        }
    }
  }

  return options;
}

function printHelp() {
  console.log(`
Distribute Skills

Usage:
  node .aiox-core/infrastructure/scripts/skills-installer/distribute-skills.js --skill notebooklm --agents social-media-manager
  node .aiox-core/infrastructure/scripts/skills-installer/distribute-skills.js --skills notebooklm,proposal-writer --agents social-media-manager,founder-growth-lead
  node .aiox-core/infrastructure/scripts/skills-installer/distribute-skills.js --all-recommended --dry-run

Options:
  --skill <name>            Single skill to distribute (repeatable)
  --skills <a,b,c>          Comma-separated skill list
  --agent <id>              Single target agent (repeatable)
  --agents <a,b,c>          Comma-separated target agents
  --all-recommended         Apply every audit recommendation marked needs_approval
  --no-sync                 Skip mirror sync after edits
  --dry-run                 Preview edits without writing
  --json                    Emit JSON report
  --help, -h                Show this help
`);
}

function ensureSkillExists(projectRoot, skillName) {
  const skillFile = path.join(projectRoot, '.agents', 'skills', skillName, 'SKILL.md');
  if (!fs.existsSync(skillFile)) {
    throw new Error(`Skill not found: ${skillFile}`);
  }
  return `BF-OS/.agents/skills/${skillName}/SKILL.md`;
}

function loadAgents(projectRoot) {
  const agentsRoot = path.join(projectRoot, '.aiox-core', 'development', 'agents');
  return listAgentFiles(agentsRoot).map(parseAgentMetadata);
}

function updateDependenciesTools(content, skillRef) {
  if (content.includes(skillRef)) {
    return { changed: false, content };
  }

  const emptyToolsMatch = content.match(/^(\s*tools:\s*)\[\]\s*$/m);
  if (emptyToolsMatch) {
    const indentMatch = emptyToolsMatch[1].match(/^(\s*)tools:/);
    const indent = indentMatch ? indentMatch[1] : '  ';
    const itemIndent = `${indent}  `;
    const replacement = `${indent}tools:\n${itemIndent}- ${skillRef}`;
    return {
      changed: true,
      content: content.replace(emptyToolsMatch[0], replacement),
    };
  }

  const toolsBlockMatch = content.match(/^(\s*tools:\s*\n)((?:\s+- .+\n)+)/m);
  if (toolsBlockMatch) {
    const existingItems = toolsBlockMatch[2].trimEnd().split('\n');
    const indentMatch = existingItems[0].match(/^(\s*)-/);
    const indent = indentMatch ? indentMatch[1] : '    ';
    const newItems = [...existingItems, `${indent}- ${skillRef}`].sort((left, right) => left.localeCompare(right));
    const replacement = `${toolsBlockMatch[1]}${newItems.join('\n')}\n`;

    return {
      changed: true,
      content: content.replace(toolsBlockMatch[0], replacement),
    };
  }

  const dependenciesMatch = content.match(/^dependencies:\n([\s\S]*?)(?=^[a-zA-Z][a-zA-Z0-9_-]*:\s*$|^```|$(?![\r\n]))/m);
  if (!dependenciesMatch) {
    throw new Error('Could not find dependencies block to update.');
  }

  const block = dependenciesMatch[0];
  const insertAt = block.length;
  const addition = `  tools:\n    - ${skillRef}\n`;
  const updatedBlock = `${block}${block.endsWith('\n') ? '' : '\n'}${addition}`;

  return {
    changed: true,
    content: content.replace(block, updatedBlock),
  };
}

function buildExplicitPlan(projectRoot, options, agents) {
  if (options.skills.length === 0 || options.agents.length === 0) {
    throw new Error('Explicit distribution requires at least one --skill and one --agent.');
  }

  const agentMap = new Map(agents.map(agent => [agent.id, agent]));
  const plan = [];

  for (const agentId of Array.from(new Set(options.agents))) {
    const agent = agentMap.get(agentId);
    if (!agent) {
      throw new Error(`Unknown agent: ${agentId}`);
    }

    for (const skillName of Array.from(new Set(options.skills))) {
      const skillRef = ensureSkillExists(projectRoot, skillName);
      plan.push({
        agentId,
        agentPath: agent.path,
        skill: skillName,
        skillRef,
      });
    }
  }

  return plan;
}

function buildRecommendedPlan(projectRoot, agents) {
  const report = buildReport(projectRoot);
  const agentMap = new Map(agents.map(agent => [agent.id, agent]));
  const plan = [];

  for (const item of report.recommendations) {
    const agent = agentMap.get(item.agent);
    if (!agent) {
      continue;
    }
    for (const recommendation of item.recommendedSkills) {
      plan.push({
        agentId: item.agent,
        agentPath: agent.path,
        skill: recommendation.skill,
        skillRef: ensureSkillExists(projectRoot, recommendation.skill),
        rationale: recommendation.rationale,
      });
    }
  }

  return plan;
}

function runSync(projectRoot, changedAgentIds) {
  const syncScript = path.join(projectRoot, '.agents', 'skills', 'agent-sync', 'scripts', 'sync-agents.js');
  const results = [];

  if (!fs.existsSync(syncScript)) {
    return [{ ok: false, message: `Sync script not found: ${syncScript}` }];
  }

  for (const agentId of changedAgentIds) {
    const run = spawnSync('node', [syncScript, '--agent', agentId], {
      cwd: projectRoot,
      encoding: 'utf8',
    });
    results.push({
      agent: agentId,
      ok: run.status === 0,
      stdout: run.stdout.trim(),
      stderr: run.stderr.trim(),
    });
  }

  return results;
}

function executePlan(projectRoot, plan, options) {
  const results = [];
  const changedAgents = new Set();

  for (const item of plan) {
    const original = fs.readFileSync(item.agentPath, 'utf8');
    const updated = updateDependenciesTools(original, item.skillRef);
    const result = {
      agent: item.agentId,
      skill: item.skill,
      path: item.agentPath,
      changed: updated.changed,
      rationale: item.rationale || null,
    };

    if (updated.changed && !options.dryRun) {
      fs.writeFileSync(item.agentPath, updated.content, 'utf8');
      changedAgents.add(item.agentId);
    }

    if (updated.changed && options.dryRun) {
      changedAgents.add(item.agentId);
    }

    results.push(result);
  }

  const syncResults = (!options.dryRun && options.sync && changedAgents.size > 0)
    ? runSync(projectRoot, Array.from(changedAgents))
    : [];

  return {
    projectRoot,
    dryRun: options.dryRun,
    planned: plan.length,
    changedAgents: Array.from(changedAgents),
    results,
    syncResults,
  };
}

function formatSummary(report) {
  const lines = [];
  lines.push(`Planned changes: ${report.planned}`);
  lines.push(`Changed agents: ${report.changedAgents.length > 0 ? report.changedAgents.join(', ') : 'none'}`);
  lines.push('');
  lines.push('Actions');
  for (const item of report.results) {
    lines.push(`- ${item.agent}: ${item.skill} -> ${item.changed ? (report.dryRun ? 'would add' : 'added') : 'already present'}`);
  }
  if (report.syncResults.length > 0) {
    lines.push('');
    lines.push('Sync');
    for (const sync of report.syncResults) {
      lines.push(`- ${sync.agent}: ${sync.ok ? 'ok' : 'failed'}`);
    }
  }
  return lines.join('\n');
}

function main() {
  const options = parseArgs();
  if (options.help) {
    printHelp();
    return;
  }

  const projectRoot = findProjectRoot(process.cwd());
  const agents = loadAgents(projectRoot);
  const plan = options.allRecommended
    ? buildRecommendedPlan(projectRoot, agents)
    : buildExplicitPlan(projectRoot, options, agents);
  const report = executePlan(projectRoot, plan, options);

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatSummary(report));
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  buildExplicitPlan,
  buildRecommendedPlan,
  executePlan,
  formatSummary,
  parseArgs,
  updateDependenciesTools,
};
