#!/usr/bin/env node

/**
 * process-docs.js
 * Processes raw docs to pretty docs (converts various formats to markdown)
 *
 * Usage: node process-docs.js [client-name]
 *    or: process-docs [client-name]
 *
 * If no client-name is provided, processes all clients.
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

// Simple conversion functions for various formats
const converters = {
  // Convert JSON to Markdown
  '.json': (content, filename) => {
    try {
      const data = JSON.parse(content);
      let md = `# ${path.basename(filename, '.json')}\n\n`;
      md += '## Data\n\n';
      md += '```json\n';
      md += JSON.stringify(data, null, 2);
      md += '\n```\n';
      return md;
    } catch (e) {
      return null;
    }
  },

  // Convert YAML to Markdown
  '.yaml': (content, filename) => {
    // Simple YAML to Markdown conversion
    let md = `# ${path.basename(filename, '.yaml')}\n\n`;
    md += '## Configuration\n\n';
    md += '```yaml\n';
    md += content;
    md += '\n```\n';
    return md;
  },

  '.yml': (content, filename) => converters['.yaml'](content, filename),

  // Convert text to Markdown
  '.txt': (content, filename) => {
    let md = `# ${path.basename(filename, '.txt')}\n\n`;
    md += content;
    return md;
  },

  // Convert HTML to Markdown (basic)
  '.html': (content, filename) => {
    let md = `# ${path.basename(filename, '.html')}\n\n`;
    // Simple HTML tag stripping
    md += content
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/\n\s*\n/g, '\n\n')
      .trim();
    return md;
  },

  // CSV to Markdown table
  '.csv': (content, filename) => {
    const lines = content.trim().split('\n');
    if (lines.length === 0) return null;

    let md = `# ${path.basename(filename, '.csv')}\n\n`;

    const headers = lines[0].split(',').map(h => h.trim());
    md += '| ' + headers.join(' | ') + ' |\n';
    md += '| ' + headers.map(() => '---').join(' | ') + ' |\n';

    for (let i = 1; i < lines.length; i++) {
      const cells = lines[i].split(',').map(c => c.trim());
      md += '| ' + cells.join(' | ') + ' |\n';
    }

    return md;
  }
};

function processFile(srcPath, destDir) {
  const ext = path.extname(srcPath).toLowerCase();
  const basename = path.basename(srcPath, ext);
  const converter = converters[ext];

  if (!converter) {
    // Copy file as-is if no converter
    const destPath = path.join(destDir, path.basename(srcPath));
    fs.copyFileSync(srcPath, destPath);
    return { converted: false, path: destPath };
  }

  try {
    const content = fs.readFileSync(srcPath, 'utf-8');
    const mdContent = converter(content, path.basename(srcPath));

    if (mdContent) {
      const destPath = path.join(destDir, `${basename}.md`);
      fs.writeFileSync(destPath, mdContent);
      return { converted: true, path: destPath };
    }
  } catch (error) {
    log(`  Warning: Failed to convert ${srcPath}: ${error.message}`, 'warning');
  }

  return { converted: false, path: null };
}

function processClientDocs(clientName) {
  const clientDir = path.join(CLIENTS_DIR, clientName);

  // Skip non-directory entries and special directories
  if (!fs.existsSync(clientDir) || !fs.statSync(clientDir).isDirectory()) {
    return null;
  }
  if (clientName.startsWith('_') || clientName.startsWith('.')) {
    return null;
  }

  const rawDir = path.join(clientDir, '01-docs', 'raw');
  const prettyDir = path.join(clientDir, '01-docs', 'pretty');

  if (!fs.existsSync(rawDir)) {
    return null;
  }

  // Ensure pretty directory exists
  if (!fs.existsSync(prettyDir)) {
    fs.mkdirSync(prettyDir, { recursive: true });
  }

  log(`Processing docs for "${clientName}"...`, 'info');

  let processed = 0;
  let converted = 0;
  let errors = 0;

  function processDirectory(srcDir, destDir) {
    const entries = fs.readdirSync(srcDir, { withFileTypes: true });

    for (const entry of entries) {
      const srcPath = path.join(srcDir, entry.name);
      const destPath = path.join(destDir, entry.name);

      if (entry.isDirectory()) {
        if (!fs.existsSync(destPath)) {
          fs.mkdirSync(destPath, { recursive: true });
        }
        processDirectory(srcPath, destPath);
      } else {
        try {
          const result = processFile(srcPath, destDir);
          if (result.path) {
            processed++;
            if (result.converted) converted++;
          }
        } catch (error) {
          errors++;
          log(`  Error processing ${srcPath}: ${error.message}`, 'error');
        }
      }
    }
  }

  processDirectory(rawDir, prettyDir);

  return { processed, converted, errors };
}

function processAllClients() {
  const entries = fs.readdirSync(CLIENTS_DIR, { withFileTypes: true });
  const clients = entries
    .filter(e => e.isDirectory() && !e.name.startsWith('_') && !e.name.startsWith('.'))
    .map(e => e.name);

  if (clients.length === 0) {
    log('No clients found', 'warning');
    return;
  }

  log(`Processing docs for ${clients.length} client(s)...\n`, 'info');

  let totalProcessed = 0;
  let totalConverted = 0;
  let totalErrors = 0;

  for (const client of clients) {
    const result = processClientDocs(client);
    if (result) {
      totalProcessed += result.processed;
      totalConverted += result.converted;
      totalErrors += result.errors;
      log(`  ✓ ${result.processed} files processed (${result.converted} converted)`, 'success');
    }
  }

  log(`\nSummary:`, 'info');
  log(`  Total files processed: ${totalProcessed}`, 'info');
  log(`  Total files converted: ${totalConverted}`, 'info');
  if (totalErrors > 0) {
    log(`  Errors: ${totalErrors}`, 'error');
  }
}

// Main execution
const clientName = process.argv[2];

if (clientName) {
  const result = processClientDocs(clientName);
  if (result === null) {
    log(`Client "${clientName}" not found or has no raw docs`, 'error');
    process.exit(1);
  }
  log(`\n✓ ${result.processed} files processed (${result.converted} converted to Markdown)`, 'success');
} else {
  processAllClients();
}
