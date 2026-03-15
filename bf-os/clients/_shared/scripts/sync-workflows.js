#!/usr/bin/env node

/**
 * sync-workflows.js
 * Syncs workflows between imported and produced folders
 *
 * Usage: node sync-workflows.js [client-name] [options]
 *    or: sync-workflows [client-name] [options]
 *
 * Options:
 *   --bidirectional    Sync both ways (default: import only)
 *   --dry-run          Show what would be synced without making changes
 *
 * If no client-name is provided, syncs all clients.
 */

const fs = require('fs');
const path = require('path');

const CLIENTS_DIR = path.resolve(__dirname, '../..');

const COLORS = {
  info: '\x1b[36m',    // cyan
  success: '\x1b[32m', // green
  error: '\x1b[31m',   // red
  warning: '\x1b[33m', // yellow
  reset: '\x1b[0m'
};

function log(message, type = 'info') {
  console.log(`${COLORS[type]}${message}${COLORS.reset}`);
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    clientName: null,
    bidirectional: false,
    dryRun: false
  };

  for (const arg of args) {
    if (arg === '--bidirectional') {
      options.bidirectional = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (!arg.startsWith('--')) {
      options.clientName = arg;
    }
  }

  return options;
}

function getFileHash(filepath) {
  const content = fs.readFileSync(filepath);
  // Simple hash for comparison
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}

function scanDirectory(dir, baseDir = dir) {
  const files = {};

  if (!fs.existsSync(dir)) {
    return files;
  }

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relativePath = path.relative(baseDir, fullPath);

    if (entry.isDirectory()) {
      const subFiles = scanDirectory(fullPath, baseDir);
      Object.assign(files, subFiles);
    } else {
      files[relativePath] = {
        fullPath,
        hash: getFileHash(fullPath),
        mtime: fs.statSync(fullPath).mtime
      };
    }
  }

  return files;
}

function syncWorkflows(clientName, options) {
  const clientDir = path.join(CLIENTS_DIR, clientName);

  if (!fs.existsSync(clientDir) || !fs.statSync(clientDir).isDirectory()) {
    return null;
  }

  if (clientName.startsWith('_') || clientName.startsWith('.')) {
    return null;
  }

  const workflowsDir = path.join(clientDir, '02-workflows');
  const importedDir = path.join(workflowsDir, 'imported');
  const producedDir = path.join(workflowsDir, 'produced');

  if (!fs.existsSync(workflowsDir)) {
    return null;
  }

  log(`Syncing workflows for "${clientName}"...`, 'info');

  const importedFiles = scanDirectory(importedDir);
  const producedFiles = scanDirectory(producedDir);

  const actions = {
    import: [],      // Copy from imported to produced
    export: [],      // Copy from produced to imported (bidirectional)
    conflict: []     // Files modified in both
  };

  // Check imported files
  for (const [relPath, fileInfo] of Object.entries(importedFiles)) {
    const producedFile = producedFiles[relPath];

    if (!producedFile) {
      // File exists only in imported
      actions.import.push({
        from: fileInfo.fullPath,
        to: path.join(producedDir, relPath),
        relPath
      });
    } else if (fileInfo.hash !== producedFile.hash) {
      // File exists in both but differs
      // Check which is newer
      if (fileInfo.mtime > producedFile.mtime) {
        actions.import.push({
          from: fileInfo.fullPath,
          to: producedFile.fullPath,
          relPath
        });
      } else if (options.bidirectional && producedFile.mtime > fileInfo.mtime) {
        actions.export.push({
          from: producedFile.fullPath,
          to: fileInfo.fullPath,
          relPath
        });
      } else if (fileInfo.mtime.getTime() !== producedFile.mtime.getTime()) {
        // Same age but different content = conflict
        actions.conflict.push({ relPath });
      }
    }
  }

  // Check for files only in produced (bidirectional)
  if (options.bidirectional) {
    for (const [relPath, fileInfo] of Object.entries(producedFiles)) {
      if (!importedFiles[relPath]) {
        actions.export.push({
          from: fileInfo.fullPath,
          to: path.join(importedDir, relPath),
          relPath
        });
      }
    }
  }

  // Execute actions
  let imported = 0;
  let exported = 0;
  let conflicts = 0;

  if (options.dryRun) {
    log('  [DRY RUN] No changes will be made', 'warning');
  }

  // Process imports
  for (const action of actions.import) {
    if (options.dryRun) {
      log(`  Would import: ${action.relPath}`, 'info');
    } else {
      fs.mkdirSync(path.dirname(action.to), { recursive: true });
      fs.copyFileSync(action.from, action.to);
      log(`  ✓ Imported: ${action.relPath}`, 'success');
    }
    imported++;
  }

  // Process exports (bidirectional)
  for (const action of actions.export) {
    if (options.dryRun) {
      log(`  Would export: ${action.relPath}`, 'info');
    } else {
      fs.mkdirSync(path.dirname(action.to), { recursive: true });
      fs.copyFileSync(action.from, action.to);
      log(`  ✓ Exported: ${action.relPath}`, 'success');
    }
    exported++;
  }

  // Report conflicts
  for (const conflict of actions.conflict) {
    log(`  ⚠ Conflict: ${conflict.relPath} (modified in both)`, 'warning');
    conflicts++;
  }

  return { imported, exported, conflicts };
}

function syncAllClients(options) {
  const entries = fs.readdirSync(CLIENTS_DIR, { withFileTypes: true });
  const clients = entries
    .filter(e => e.isDirectory() && !e.name.startsWith('_') && !e.name.startsWith('.'))
    .map(e => e.name);

  if (clients.length === 0) {
    log('No clients found', 'warning');
    return;
  }

  log(`Syncing workflows for ${clients.length} client(s)...\n`, 'info');

  let totalImported = 0;
  let totalExported = 0;
  let totalConflicts = 0;

  for (const client of clients) {
    const result = syncWorkflows(client, options);
    if (result) {
      totalImported += result.imported;
      totalExported += result.exported;
      totalConflicts += result.conflicts;

      if (result.imported || result.exported || result.conflicts) {
        log(`  ${result.imported} imported, ${result.exported} exported, ${result.conflicts} conflicts`, 'info');
      } else {
        log(`  ✓ Already in sync`, 'success');
      }
    }
  }

  log(`\nSummary:`, 'info');
  log(`  Total imported: ${totalImported}`, 'info');
  if (options.bidirectional) {
    log(`  Total exported: ${totalExported}`, 'info');
  }
  if (totalConflicts > 0) {
    log(`  Conflicts: ${totalConflicts} (manual resolution required)`, 'warning');
  }
}

// Main execution
const options = parseArgs();

if (options.clientName) {
  const result = syncWorkflows(options.clientName, options);
  if (result === null) {
    log(`Client "${options.clientName}" not found or has no workflows directory`, 'error');
    process.exit(1);
  }
  log(`\n✓ Synced: ${result.imported} imported, ${result.exported} exported`, 'success');
  if (result.conflicts > 0) {
    log(`⚠ ${result.conflicts} conflicts need manual resolution`, 'warning');
  }
} else {
  syncAllClients(options);
}
