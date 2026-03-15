# Story: NotebookLM Skill For Codex

## Story ID
STORY-OPS-2026-03-11-NOTEBOOKLM-CODEX-SKILL

## Status
Done

## Priority
Medium

## Objective
Disponibilizar uma skill local do NotebookLM para o ambiente Codex deste repositório, baseada na skill existente em `.claude/skills/notebooklm/SKILL.md`.

## Context
O projeto usa configuração local-first para skills do Codex em `.codex/skills/`. A skill de origem já existia no ambiente Claude, mas ainda não estava disponível localmente para o Codex dentro deste repositório.

## Requirements

- [x] A skill `notebooklm` existe em `.codex/skills/notebooklm/SKILL.md`
- [x] O conteúdo é adaptado para uso no Codex
- [x] A skill documenta gatilhos, pré-condições e regras operacionais
- [x] A skill preserva práticas seguras para autenticação, geração e downloads

## Acceptance Criteria

- [x] O arquivo `.codex/skills/notebooklm/SKILL.md` está presente
- [x] A frontmatter inclui `name` e `description`
- [x] A skill orienta uso do CLI `notebooklm` em workflows do Codex
- [x] A story contém checklist e file list atualizados

## File List

- `.codex/skills/notebooklm/SKILL.md`
- `docs/stories/internal/STORY-OPS-2026-03-11-notebooklm-codex-skill.story.md`

## Notes

- A versão criada foi simplificada e adaptada ao contexto Codex/local-first do BF-OS.
- Nenhum comando do NotebookLM foi executado nesta entrega; o trabalho cobre a disponibilidade da skill e sua documentação operacional.
