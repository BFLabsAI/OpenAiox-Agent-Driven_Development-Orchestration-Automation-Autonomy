#!/usr/bin/env node

/**
 * create-client.js
 * Creates a new client from the template structure
 *
 * Usage: node create-client.js <client-name>
 *    or: create-client <client-name>
 */

const fs = require('fs');
const path = require('path');

const CLIENTS_DIR = path.resolve(__dirname, '../..');
const TEMPLATE_DIR = path.join(CLIENTS_DIR, '_templates');

function log(message, type = 'info') {
  const colors = {
    info: '\x1b[36m',    // cyan
    success: '\x1b[32m', // green
    error: '\x1b[31m',   // red
    warning: '\x1b[33m', // yellow
    reset: '\x1b[0m'
  };
  console.log(`${colors[type]}${message}${colors.reset}`);
}

function copyDirectory(src, dest, clientName) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath, clientName);
    } else {
      let content = fs.readFileSync(srcPath, 'utf-8');
      // Replace template variables
      content = content.replace(/\{\{CLIENT_NAME\}\}/g, clientName);
      content = content.replace(/\{\{CLIENT_NAME_LOWER\}\}/g, clientName.toLowerCase());
      content = content.replace(/\{\{DATE\}\}/g, new Date().toISOString().split('T')[0]);
      fs.writeFileSync(destPath, content);
    }
  }
}

function createClient(clientName) {
  // Validate client name
  if (!clientName) {
    log('Error: Client name is required', 'error');
    log('Usage: create-client <client-name>', 'info');
    process.exit(1);
  }

  // Check for valid characters
  if (!/^[a-zA-Z0-9_-]+$/.test(clientName)) {
    log('Error: Client name must contain only letters, numbers, hyphens, and underscores', 'error');
    process.exit(1);
  }

  const clientDir = path.join(CLIENTS_DIR, clientName);

  // Check if client already exists
  if (fs.existsSync(clientDir)) {
    log(`Error: Client "${clientName}" already exists`, 'error');
    process.exit(1);
  }

  // Check if template exists
  if (!fs.existsSync(TEMPLATE_DIR)) {
    log(`Error: Template directory not found at ${TEMPLATE_DIR}`, 'error');
    process.exit(1);
  }

  log(`Creating client "${clientName}"...`, 'info');

  try {
    // Copy template structure
    copyDirectory(TEMPLATE_DIR, clientDir, clientName);

    // Create client metadata file
    const metadata = {
      name: clientName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: '1.0.0'
    };
    fs.writeFileSync(
      path.join(clientDir, '.client.json'),
      JSON.stringify(metadata, null, 2)
    );

    log(`✓ Client "${clientName}" created successfully`, 'success');
    log(`  Location: ${clientDir}`, 'info');
    log(`\nNext steps:`, 'info');
    log(`  1. cd ${clientName}`, 'info');
    log(`  2. Review and customize the docs/ directory`, 'info');
    log(`  3. Add workflows to workflows/imported/ or workflows/produced/`, 'info');

  } catch (error) {
    log(`Error creating client: ${error.message}`, 'error');
    process.exit(1);
  }
}

// Main execution
const clientName = process.argv[2];
createClient(clientName);
