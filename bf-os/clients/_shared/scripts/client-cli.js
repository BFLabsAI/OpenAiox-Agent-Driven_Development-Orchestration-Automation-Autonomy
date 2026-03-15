#!/usr/bin/env node

/**
 * client-cli.js
 * Main CLI tool for client management operations
 *
 * Usage: client-cli <command> [options]
 *
 * Commands:
 *   list [client-name]     List all clients or show details for a specific client
 *   create <client-name>   Create a new client from template
 *   process [client-name]  Process raw docs to pretty docs
 *   status [client-name]   Show status of client(s)
 *   sync [client-name]     Sync workflows between imported and produced
 *   help                   Show this help message
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CLIENTS_DIR = path.resolve(__dirname, '../..');
const SCRIPTS_DIR = __dirname;

const COLORS = {
  info: '\x1b[36m',    // cyan
  success: '\x1b[32m', // green
  error: '\x1b[31m',   // red
  warning: '\x1b[33m', // yellow
  bold: '\x1b[1m',
  reset: '\x1b[0m'
};

function log(message, type = 'info') {
  console.log(`${COLORS[type]}${message}${COLORS.reset}`);
}

function getClients() {
  const entries = fs.readdirSync(CLIENTS_DIR, { withFileTypes: true });
  return entries
    .filter(e => e.isDirectory() && !e.name.startsWith('_') && !e.name.startsWith('.'))
    .map(e => e.name);
}

function getClientInfo(clientName) {
  const clientDir = path.join(CLIENTS_DIR, clientName);
  const metadataPath = path.join(clientDir, '.client.json');

  const info = {
    name: clientName,
    createdAt: null,
    version: null,
    docs: { raw: 0, pretty: 0 },
    workflows: { imported: 0, produced: 0 },
    prompts: { agents: 0, general: 0, tools: 0 }
  };

  // Read metadata if exists
  if (fs.existsSync(metadataPath)) {
    try {
      const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));
      info.createdAt = metadata.createdAt;
      info.version = metadata.version;
    } catch (e) {
      // Ignore parse errors
    }
  }

  // Count docs
  const rawDir = path.join(clientDir, '01-docs', 'raw');
  const prettyDir = path.join(clientDir, '01-docs', 'pretty');
  if (fs.existsSync(rawDir)) {
    info.docs.raw = countFiles(rawDir);
  }
  if (fs.existsSync(prettyDir)) {
    info.docs.pretty = countFiles(prettyDir);
  }

  // Count workflows
  const importedDir = path.join(clientDir, '02-workflows', 'imported');
  const producedDir = path.join(clientDir, '02-workflows', 'produced');
  if (fs.existsSync(importedDir)) {
    info.workflows.imported = countFiles(importedDir);
  }
  if (fs.existsSync(producedDir)) {
    info.workflows.produced = countFiles(producedDir);
  }

  // Count prompts
  const agentsDir = path.join(clientDir, '03-prompts', 'agents');
  const generalDir = path.join(clientDir, '03-prompts', 'general-purpose');
  const toolsDir = path.join(clientDir, '03-prompts', 'tools');
  if (fs.existsSync(agentsDir)) {
    info.prompts.agents = countFiles(agentsDir);
  }
  if (fs.existsSync(generalDir)) {
    info.prompts.general = countFiles(generalDir);
  }
  if (fs.existsSync(toolsDir)) {
    info.prompts.tools = countFiles(toolsDir);
  }

  return info;
}

function countFiles(dir) {
  let count = 0;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      count += countFiles(path.join(dir, entry.name));
    } else {
      count++;
    }
  }
  return count;
}

function formatDate(dateStr) {
  if (!dateStr) return 'Unknown';
  const date = new Date(dateStr);
  return date.toLocaleDateString();
}

function cmdList(args) {
  const clientName = args[0];

  if (clientName) {
    // Show details for specific client
    const clientDir = path.join(CLIENTS_DIR, clientName);
    if (!fs.existsSync(clientDir)) {
      log(`Client "${clientName}" not found`, 'error');
      process.exit(1);
    }

    const info = getClientInfo(clientName);

    console.log(`\n${COLORS.bold}Client: ${info.name}${COLORS.reset}\n`);
    console.log(`  Created: ${formatDate(info.createdAt)}`);
    console.log(`  Version: ${info.version || 'N/A'}`);
    console.log(`\n  Docs:`);
    console.log(`    Raw:    ${info.docs.raw} files`);
    console.log(`    Pretty: ${info.docs.pretty} files`);
    console.log(`\n  Workflows:`);
    console.log(`    Imported: ${info.workflows.imported} files`);
    console.log(`    Produced: ${info.workflows.produced} files`);
    console.log(`\n  Prompts:`);
    console.log(`    Agents:         ${info.prompts.agents} files`);
    console.log(`    General:        ${info.prompts.general} files`);
    console.log(`    Tools:          ${info.prompts.tools} files`);
    console.log();
  } else {
    // List all clients
    const clients = getClients();

    if (clients.length === 0) {
      log('No clients found', 'warning');
      log('Use "client-cli create <name>" to create a new client', 'info');
      return;
    }

    console.log(`\n${COLORS.bold}Clients (${clients.length}):${COLORS.reset}\n`);

    for (const client of clients) {
      const info = getClientInfo(client);
      const totalWorkflows = info.workflows.imported + info.workflows.produced;
      const totalPrompts = info.prompts.agents + info.prompts.general + info.prompts.tools;

      console.log(`  ${COLORS.bold}${client}${COLORS.reset}`);
      console.log(`    Created: ${formatDate(info.createdAt)}`);
      console.log(`    Docs: ${info.docs.raw + info.docs.pretty} files`);
      console.log(`    Workflows: ${totalWorkflows} files`);
      console.log(`    Prompts: ${totalPrompts} files`);
      console.log();
    }
  }
}

function cmdCreate(args) {
  const clientName = args[0];
  if (!clientName) {
    log('Error: Client name is required', 'error');
    log('Usage: client-cli create <client-name>', 'info');
    process.exit(1);
  }

  const scriptPath = path.join(SCRIPTS_DIR, 'create-client.js');
  execSync(`node "${scriptPath}" "${clientName}"`, { stdio: 'inherit' });
}

function cmdProcess(args) {
  const clientName = args[0];
  const scriptPath = path.join(SCRIPTS_DIR, 'process-docs.js');

  if (clientName) {
    execSync(`node "${scriptPath}" "${clientName}"`, { stdio: 'inherit' });
  } else {
    execSync(`node "${scriptPath}"`, { stdio: 'inherit' });
  }
}

function cmdStatus(args) {
  const clientName = args[0];

  if (clientName) {
    const clientDir = path.join(CLIENTS_DIR, clientName);
    if (!fs.existsSync(clientDir)) {
      log(`Client "${clientName}" not found`, 'error');
      process.exit(1);
    }

    const info = getClientInfo(clientName);

    console.log(`\n${COLORS.bold}Status: ${info.name}${COLORS.reset}\n`);

    // Check docs status
    const docsOutOfSync = info.docs.raw !== info.docs.pretty;
    if (docsOutOfSync) {
      log(`  ⚠ Docs out of sync: ${info.docs.raw} raw, ${info.docs.pretty} pretty`, 'warning');
      log(`    Run "client-cli process ${clientName}" to sync`, 'info');
    } else {
      log(`  ✓ Docs in sync (${info.docs.pretty} files)`, 'success');
    }

    // Check workflows status
    const workflowsOutOfSync = info.workflows.imported !== info.workflows.produced;
    if (workflowsOutOfSync) {
      log(`  ⚠ Workflows out of sync: ${info.workflows.imported} imported, ${info.workflows.produced} produced`, 'warning');
      log(`    Run "client-cli sync ${clientName}" to sync`, 'info');
    } else {
      log(`  ✓ Workflows in sync (${info.workflows.produced} files)`, 'success');
    }

    console.log();
  } else {
    // Show status for all clients
    const clients = getClients();

    if (clients.length === 0) {
      log('No clients found', 'warning');
      return;
    }

    console.log(`\n${COLORS.bold}Status Overview:${COLORS.reset}\n`);
    console.log(`  ${'Client'.padEnd(20)} ${'Docs'.padEnd(10)} ${'Workflows'.padEnd(12)} Status`);
    console.log(`  ${'-'.repeat(60)}`);

    for (const client of clients) {
      const info = getClientInfo(client);
      const docsStatus = info.docs.raw === info.docs.pretty ? '✓' : '⚠';
      const wfStatus = info.workflows.imported === info.workflows.produced ? '✓' : '⚠';
      const overallStatus = (docsStatus === '✓' && wfStatus === '✓') ? '✓ Synced' : '⚠ Needs sync';

      const color = overallStatus === '✓ Synced' ? COLORS.success : COLORS.warning;
      console.log(`  ${client.padEnd(20)} ${(info.docs.raw + '/' + info.docs.pretty).padEnd(10)} ${(info.workflows.imported + '/' + info.workflows.produced).padEnd(12)} ${color}${overallStatus}${COLORS.reset}`);
    }

    console.log();
  }
}

function cmdSync(args) {
  const clientName = args[0];
  const bidirectional = args.includes('--bidirectional');
  const dryRun = args.includes('--dry-run');

  const scriptPath = path.join(SCRIPTS_DIR, 'sync-workflows.js');
  let cmd = `node "${scriptPath}"`;

  if (clientName && !clientName.startsWith('--')) {
    cmd += ` "${clientName}"`;
  }
  if (bidirectional) {
    cmd += ' --bidirectional';
  }
  if (dryRun) {
    cmd += ' --dry-run';
  }

  execSync(cmd, { stdio: 'inherit' });
}

function cmdHelp() {
  console.log(`
${COLORS.bold}client-cli${COLORS.reset} - Client management tool

${COLORS.bold}Usage:${COLORS.reset} client-cli <command> [options]

${COLORS.bold}Commands:${COLORS.reset}
  list [client]          List all clients or show details for a specific client
  create <name>          Create a new client from template
  process [client]       Process raw docs to pretty docs
  status [client]        Show status of client(s)
  sync [client]          Sync workflows between imported and produced
                           Options: --bidirectional, --dry-run
  help                   Show this help message

${COLORS.bold}Examples:${COLORS.reset}
  client-cli list                    List all clients
  client-cli list acme-corp          Show details for acme-corp
  client-cli create acme-corp        Create new client
  client-cli process acme-corp       Process docs for acme-corp
  client-cli status                  Show status for all clients
  client-cli sync --dry-run          Preview workflow sync

${COLORS.bold}Directory Structure:${COLORS.reset}
  clients/
    _shared/scripts/     CLI scripts
    _templates/          Client template
    <client-name>/
      01-docs/
        raw/             Raw documentation files
        pretty/          Processed markdown files
      02-workflows/
        imported/        External workflow definitions
        produced/        Generated workflow definitions
      03-prompts/
        agents/          Agent-specific prompts
        general-purpose/ General prompts
        tools/           Tool-specific prompts
      04-general-docs/   General documentation
`);
}

// Main execution
const args = process.argv.slice(2);
const command = args[0];
const commandArgs = args.slice(1);

switch (command) {
  case 'list':
    cmdList(commandArgs);
    break;
  case 'create':
    cmdCreate(commandArgs);
    break;
  case 'process':
    cmdProcess(commandArgs);
    break;
  case 'status':
    cmdStatus(commandArgs);
    break;
  case 'sync':
    cmdSync(commandArgs);
    break;
  case 'help':
  case '--help':
  case '-h':
  default:
    cmdHelp();
    break;
}
