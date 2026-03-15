/**
 * Doctor Check: Agent Memory
 *
 * Validates MEMORY.md files exist for all framework agents in development/agents/.
 *
 * @module aiox-core/doctor/checks/agent-memory
 * @story INS-4.1
 */

const path = require('path');
const fs = require('fs');

const name = 'agent-memory';

const MEMORY_DIR_ALIASES = {
  'ux-design-expert': 'ux',
};

function getExpectedAgents(agentsDir) {
  if (!fs.existsSync(agentsDir)) {
    return [];
  }

  return fs
    .readdirSync(agentsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name.replace(/\.md$/, ''))
    .sort();
}

function resolveMemoryDir(agentId) {
  return MEMORY_DIR_ALIASES[agentId] || agentId;
}

function readAgentMetadata(agentsDir, agentId) {
  const agentPath = path.join(agentsDir, `${agentId}.md`);
  const content = fs.readFileSync(agentPath, 'utf8');
  const nameMatch = content.match(/\n\s*name:\s*([^\n#]+)/);
  const titleMatch = content.match(/\n\s*title:\s*([^\n#]+)/);

  return {
    name: nameMatch ? nameMatch[1].trim() : agentId,
    title: titleMatch ? titleMatch[1].trim() : '',
  };
}

async function run(context) {
  const agentsDir = path.join(context.projectRoot, '.aiox-core', 'development', 'agents');

  if (!fs.existsSync(agentsDir)) {
    return {
      check: name,
      status: 'FAIL',
      message: 'Agents directory not found',
      fixCommand: 'aiox doctor --fix',
    };
  }

  const expectedAgents = getExpectedAgents(agentsDir);
  const missing = expectedAgents.filter(
    (agentId) => !fs.existsSync(path.join(agentsDir, resolveMemoryDir(agentId), 'MEMORY.md')),
  );

  if (missing.length === 0) {
    return {
      check: name,
      status: 'PASS',
      message: `${expectedAgents.length}/${expectedAgents.length} MEMORY.md files present`,
      fixCommand: null,
    };
  }

  const present = expectedAgents.length - missing.length;

  return {
    check: name,
    status: 'WARN',
    message: `${present}/${expectedAgents.length} MEMORY.md files present (missing: ${missing.join(', ')})`,
    fixCommand: 'aiox doctor --fix',
  };
}

module.exports = {
  name,
  run,
  getExpectedAgents,
  resolveMemoryDir,
  readAgentMetadata,
};
