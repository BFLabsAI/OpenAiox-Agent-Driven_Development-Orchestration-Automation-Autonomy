# Story: Skill Manager And Shared Skills Installer

## Story ID
STORY-OPS-2026-03-11-SKILL-MANAGER-AND-INSTALLER

## Status
Done

## Priority
High

## Objective
Criar um fluxo AIOX para instalar skills de terceiros individualmente ou em batch, validar `.agents/skills` como source of truth com links em `.claude/skills` e `.agent/skills`, e introduzir o agente `skill-manager` com auditoria baseada em sugestões aprováveis.

## Context
O BF-OS usa `.agents/skills` como base compartilhada de skills. O fluxo manual com `npx skills add` precisava virar processo repetível, com manifesto padrão, validação pós-instalação e governança sem edição automática de agentes.

## Requirements

- [x] Existe instalador Node para skill individual e batch
- [x] Instalação `project` valida `.agents/skills`, `.claude/skills` e `.agent/skills`
- [x] Existe manifesto padrão em `.aiox-core/manifests/skills-install-manifest.json`
- [x] Existe agente `skill-manager`
- [x] O auditor gera apenas sugestões com aprovação humana obrigatória
- [x] A documentação operacional foi adicionada

## Acceptance Criteria

- [x] `install-batch-project.js` suporta `--repo/--skill` e `--manifest`
- [x] `install-batch-global.js` existe
- [x] `audit-skills.js` emite recomendações com `needs_approval`
- [x] `skill-manager.md` referencia tasks e tools corretos
- [x] O manifesto padrão existe em `.aiox-core/manifests/skills-install-manifest.json`
- [x] A story contém checklist e file list atualizados

## File List

- `.aiox-core/infrastructure/scripts/skills-installer/install-batch.js`
- `.aiox-core/infrastructure/scripts/skills-installer/install-batch-project.js`
- `.aiox-core/infrastructure/scripts/skills-installer/install-batch-global.js`
- `.aiox-core/infrastructure/scripts/skills-installer/audit-skills.js`
- `.aiox-core/infrastructure/scripts/skills-installer/README.md`
- `.aiox-core/development/agents/aiox-master.md`
- `.aiox-core/development/agents/analyst.md`
- `.aiox-core/development/agents/analytics-dashboard-lead.md`
- `.aiox-core/development/agents/copy-chief.md`
- `.aiox-core/development/agents/dev.md`
- `.aiox-core/development/agents/devops.md`
- `.aiox-core/development/agents/dg-cmo.md`
- `.aiox-core/development/agents/founder-growth-lead.md`
- `.aiox-core/development/agents/marketing-ops-planner.md`
- `.aiox-core/development/agents/paid-media-lead.md`
- `.aiox-core/development/agents/pm.md`
- `.aiox-core/development/agents/skill-manager.md`
- `.aiox-core/development/agent-changelog.md`
- `.aiox-core/development/agents/sm.md`
- `.aiox-core/development/agents/social-media-manager.md`
- `.aiox-core/development/agents/ux-conversion-lead.md`
- `.aiox-core/development/agents/ux-design-expert.md`
- `.aiox-core/development/tasks/skill-manager-install-skill.md`
- `.aiox-core/development/tasks/skill-manager-install-batch.md`
- `.aiox-core/development/tasks/skill-manager-audit-skills.md`
- `.aiox-core/development/tasks/skill-manager-recommend-skills.md`
- `.aiox-core/manifests/skills-install-manifest.json`
- `.aiox-core/manifests/agents.csv`
- `.aiox-core/install-manifest.yaml`
- `.aiox-core/package.json`
- `docs/stories/internal/STORY-OPS-2026-03-11-skill-manager-and-installer.story.md`

## Notes

- `.agents/skills` permanece como source of truth.
- O sync pós-instalação é complementar à validação explícita dos três alvos.
- O auditor não aplica alterações. Ele apenas sugere e aguarda aprovação.
