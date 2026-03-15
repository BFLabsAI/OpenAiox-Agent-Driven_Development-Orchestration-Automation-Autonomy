#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'when', 'into', 'your',
  'will', 'have', 'only', 'also', 'they', 'them', 'then', 'than', 'their',
  'about', 'after', 'before', 'where', 'which', 'while', 'should', 'using',
  'used', 'use', 'into', 'over', 'under', 'through', 'between', 'across',
  'agent', 'skills', 'skill', 'code', 'project', 'repo', 'batch', 'global',
  'local', 'install', 'installation', 'manager', 'system',
]);

function findProjectRoot(startDir = process.cwd()) {
  let current = path.resolve(startDir);

  while (true) {
    if (fs.existsSync(path.join(current, '.aiox-core'))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      return path.resolve(startDir);
    }
    current = parent;
  }
}

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function tokenize(text) {
  return Array.from(new Set(
    String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .split(/\s+/)
      .map(token => token.trim())
      .filter(token => token.length > 2 && !STOPWORDS.has(token))
  ));
}

function listSkillDirs(skillsRoot) {
  if (!fs.existsSync(skillsRoot)) {
    return [];
  }

  return fs.readdirSync(skillsRoot, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .filter(name => fs.existsSync(path.join(skillsRoot, name, 'SKILL.md')))
    .sort();
}

function listAgentFiles(agentsRoot) {
  if (!fs.existsSync(agentsRoot)) {
    return [];
  }

  return fs.readdirSync(agentsRoot, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
    .map(entry => path.join(agentsRoot, entry.name))
    .sort();
}

function parseSkillMetadata(skillsRoot, skillName) {
  const skillPath = path.join(skillsRoot, skillName, 'SKILL.md');
  const content = readFile(skillPath);
  const descriptionMatch = content.match(/^description:\s*(.+)$/m);
  const titleMatch = content.match(/^#\s+(.+)$/m);

  return {
    name: skillName,
    path: skillPath,
    description: descriptionMatch ? descriptionMatch[1].trim() : '',
    title: titleMatch ? titleMatch[1].trim() : skillName,
  };
}

function parseAgentMetadata(agentPath) {
  const content = readFile(agentPath);
  const idMatch = content.match(/^\s*id:\s*([a-z0-9-]+)/m);
  const titleMatch = content.match(/^\s*title:\s*["']?(.+?)["']?\s*$/m);
  const whenMatch = content.match(/^\s*whenToUse:\s*["']?(.+?)["']?\s*$/m);
  const referencedSkills = Array.from(new Set(
    [...content.matchAll(/BF-OS\/\.agents\/skills\/([^/]+)\/SKILL\.md/g)].map(match => match[1])
  )).sort();

  return {
    id: idMatch ? idMatch[1] : path.basename(agentPath, '.md'),
    title: titleMatch ? titleMatch[1].trim() : path.basename(agentPath, '.md'),
    whenToUse: whenMatch ? whenMatch[1].trim() : '',
    path: agentPath,
    content,
    referencedSkills,
  };
}

module.exports = {
  STOPWORDS,
  findProjectRoot,
  listAgentFiles,
  listSkillDirs,
  parseAgentMetadata,
  parseSkillMetadata,
  readFile,
  tokenize,
};
