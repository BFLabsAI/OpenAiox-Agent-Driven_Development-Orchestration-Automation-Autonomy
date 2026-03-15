#!/usr/bin/env node
'use strict';

const path = require('path');
const {
  findProjectRoot,
  listAgentFiles,
  listSkillDirs,
  parseAgentMetadata,
  parseSkillMetadata,
  tokenize,
} = require('./common');

function scoreRecommendation(agent, skill) {
  const haystack = tokenize(`${agent.title} ${agent.whenToUse} ${agent.content}`);
  const haystackSet = new Set(haystack);
  const skillTokens = tokenize(`${skill.name} ${skill.description} ${skill.title}`);
  let score = 0;

  for (const token of skillTokens) {
    if (haystackSet.has(token)) {
      score += token.length >= 8 ? 3 : 2;
    }
  }

  if (agent.content.toLowerCase().includes(skill.name.toLowerCase())) {
    score += 4;
  }

  return score;
}

function explainRecommendation(agent, skill) {
  const haystack = new Set(tokenize(`${agent.title} ${agent.whenToUse} ${agent.content}`));
  const skillTokens = tokenize(`${skill.name} ${skill.description} ${skill.title}`);
  const overlaps = skillTokens.filter(token => haystack.has(token)).slice(0, 5);

  if (overlaps.length === 0) {
    return `Potential fit based on overall role overlap between ${agent.id} and ${skill.name}.`;
  }

  return `Matched tokens: ${overlaps.join(', ')}.`;
}

function buildReport(projectRoot) {
  const skillsRoot = path.join(projectRoot, '.agents', 'skills');
  const agentsRoot = path.join(projectRoot, '.aiox-core', 'development', 'agents');
  const skills = listSkillDirs(skillsRoot).map(name => parseSkillMetadata(skillsRoot, name));
  const agents = listAgentFiles(agentsRoot).map(parseAgentMetadata);

  const coverage = skills.map(skill => ({
    skill: skill.name,
    usedBy: agents.filter(agent => agent.referencedSkills.includes(skill.name)).map(agent => agent.id),
  }));

  const recommendations = agents.map((agent) => {
    const recommended = skills
      .filter(skill => !agent.referencedSkills.includes(skill.name))
      .map((skill) => ({
        skill: skill.name,
        score: scoreRecommendation(agent, skill),
        approvalStatus: 'needs_approval',
        rationale: explainRecommendation(agent, skill),
        suggestedAction: `Consider adding BF-OS/.agents/skills/${skill.name}/SKILL.md to dependencies.tools for ${agent.id}.`,
      }))
      .filter(item => item.score >= 4)
      .sort((left, right) => right.score - left.score || left.skill.localeCompare(right.skill))
      .slice(0, 5);

    return {
      agent: agent.id,
      title: agent.title,
      referencedSkills: agent.referencedSkills,
      recommendedSkills: recommended,
    };
  });

  return {
    projectRoot,
    skillCount: skills.length,
    agentCount: agents.length,
    coverage,
    recommendations,
  };
}

function formatReport(report) {
  const lines = [];
  lines.push(`Skills: ${report.skillCount}`);
  lines.push(`Agents: ${report.agentCount}`);
  lines.push('');
  lines.push('Coverage');
  for (const item of report.coverage) {
    lines.push(`- ${item.skill}: ${item.usedBy.length > 0 ? item.usedBy.join(', ') : 'no agent references yet'}`);
  }
  lines.push('');
  lines.push('Recommendations');
  for (const item of report.recommendations) {
    const picks = item.recommendedSkills.length > 0
      ? item.recommendedSkills.map(entry => `${entry.skill} (${entry.score}, ${entry.approvalStatus})`).join(', ')
      : 'no strong matches';
    lines.push(`- ${item.agent}: ${picks}`);
    for (const entry of item.recommendedSkills) {
      lines.push(`  rationale: ${entry.skill} -> ${entry.rationale}`);
      lines.push(`  next: ${entry.suggestedAction}`);
    }
  }
  return lines.join('\n');
}

function main() {
  const asJson = process.argv.includes('--json');
  const projectRoot = findProjectRoot(process.cwd());
  const report = buildReport(projectRoot);

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatReport(report));
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  buildReport,
  explainRecommendation,
  formatReport,
  scoreRecommendation,
};
