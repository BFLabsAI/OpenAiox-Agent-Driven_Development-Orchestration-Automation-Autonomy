'use strict';

const fs = require('fs');
const path = require('path');

function ensureTrailingNewline(text) {
  return text.endsWith('\n') ? text : `${text}\n`;
}

function normalizeEntries(entries = []) {
  return [...new Set(entries.map((entry) => String(entry || '').trim()).filter(Boolean))].sort();
}

function readGitignore(filePath) {
  if (!fs.existsSync(filePath)) {
    return [];
  }

  return fs.readFileSync(filePath, 'utf8')
    .split('\n')
    .map((line) => line.trimEnd());
}

function mergeGitignoreEntries(filePath, entries = []) {
  const existing = readGitignore(filePath);
  const merged = normalizeEntries([...existing.filter(Boolean), ...entries]);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, ensureTrailingNewline(merged.join('\n')), 'utf8');
  return merged;
}

module.exports = {
  mergeGitignoreEntries,
  normalizeEntries,
  readGitignore,
};
