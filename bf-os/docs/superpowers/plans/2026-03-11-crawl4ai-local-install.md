# Crawl4AI Local Install Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** preparar `apps/crawl4ai` para instalação local do `crawl4ai`, com setup previsível, documentação mínima e validação operacional sem Docker.

**Architecture:** `crawl4ai` será tratado como uma app Python isolada dentro de `apps/`, seguindo o padrão já usado por `apps/client-group-manager-service`. A instalação será local com `uv` + virtualenv + setup de browser/Playwright, sem acoplar a app a um workspace Node/Turborepo inexistente na raiz atual.

**Tech Stack:** Python 3.11/3.12, uv, Crawl4AI, Playwright/Chromium, Makefile, Markdown

---

## File Structure

- `apps/crawl4ai/README.md`
  Responsável por documentar setup, execução e troubleshooting básico.
- `apps/crawl4ai/.gitignore`
  Responsável por manter `.venv`, `.crawl4ai` e `*.egg-info` fora do versionamento.
- `apps/crawl4ai/pyproject.toml`
  Responsável por declarar a app Python e dependências mínimas.
- `apps/crawl4ai/Makefile`
  Responsável por expor comandos curtos como `setup`, `doctor` e `smoke`.
- `apps/crawl4ai/.env.example`
  Responsável por documentar variáveis opcionais como chaves de LLM, se necessárias.
- `apps/crawl4ai/fixtures/index.html`
  Responsável por fornecer o fixture HTTP local usado no smoke end-to-end.
- `apps/crawl4ai/scripts/prepare_runtime.py`
  Responsável por preparar o runtime local do Crawl4AI antes do doctor e do smoke.
- `docs/stories/internal/STORY-OPS-2026-03-11-crawl4ai-local-install.story.md`
  Responsável pelo rastreamento da entrega.

## Success Definition

- Existe uma pasta `apps/crawl4ai` com documentação e scripts mínimos.
- Um operador consegue criar `.venv`, instalar `crawl4ai`, executar `crawl4ai-setup` e validar com `crawl4ai-doctor`.
- O fluxo local fica claro sem depender de Docker.

## Milestones

| # | Milestone | Owner | Success Criteria |
|---|-----------|-------|------------------|
| 1 | Planejamento aprovado | @aiox-master | Story e plano revisados |
| 2 | Scaffold Python criado | @dev | `apps/crawl4ai` contém arquivos mínimos |
| 3 | Instalação local validada | @dev | `crawl4ai-setup` e `crawl4ai-doctor` executam com sucesso |
| 4 | Qualidade e handoff | @qa / @devops | Checklist final e instruções de uso revisadas |

## Dependencies Map

`Story` -> `Scaffold apps/crawl4ai` -> `Install local deps` -> `Run setup/doctor` -> `QA review` -> `DevOps handoff`

## Risks & Mitigation

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Python 3.14 quebrar compatibilidade | High | Medium | Preferir Python 3.11/3.12 |
| Playwright/Chromium falhar no setup | High | Medium | Rodar `python -m playwright install --with-deps chromium` |
| Usuário assumir Turborepo na raiz | Medium | High | Documentar que a raiz atual não tem `turbo.json` |
| Dependências extras de LLM confundirem o setup | Medium | Medium | Tratar LLM como opcional no README inicial |

## Agent Tasks

### Task 1: Story And Scope Lock

**Owner:** `@sm`

**Files:**
- Create/Modify: `docs/stories/internal/STORY-OPS-2026-03-11-crawl4ai-local-install.story.md`

- [x] Confirmar que o escopo é apenas instalação local em `apps/crawl4ai`
- [x] Confirmar que Docker está fora de escopo
- [x] Confirmar que a story tem checklist e file list atualizados

### Task 2: Create Python App Scaffold

**Owner:** `@dev`

**Files:**
- Create: `apps/crawl4ai/pyproject.toml`
- Create: `apps/crawl4ai/Makefile`
- Create: `apps/crawl4ai/.env.example`
- Modify: `apps/crawl4ai/README.md`

- [x] Criar `apps/crawl4ai/`
- [x] Adicionar `pyproject.toml` com `requires-python >=3.12,<3.13`
- [x] Fixar `chardet<6` para remover warning recorrente do `requests`
- [x] Adicionar `Makefile` com comandos `setup`, `doctor` e `smoke`
- [x] Adicionar `.env.example` com placeholders opcionais
- [x] Adicionar isolamento de runtime com `CRAWL4_AI_BASE_DIRECTORY=/tmp/bf-os-crawl4ai`
- [x] Adicionar fixture HTTP local para smoke end-to-end determinístico
- [x] Ajustar `README.md` para refletir os comandos reais do scaffold

### Task 3: Install And Validate Local Runtime

**Owner:** `@dev`

**Files:**
- Modify: `apps/crawl4ai/README.md`

- [x] Criar `.venv` com `uv venv`
- [x] Instalar `crawl4ai` via `uv pip install -e ".[dev]"`
- [x] Rodar `crawl4ai-setup`
- [x] Rodar `crawl4ai-doctor`
- [x] Corrigir reinstalação limpa preparando runtime local antes do doctor e smoke
- [x] Migrar smoke de URL externa para fixture HTTP local
- [x] Não foi necessário rodar `python -m playwright install --with-deps chromium` manualmente
- [x] Registrar qualquer ajuste real necessário no `README.md`

### Task 4: Quality Verification

**Owner:** `@qa`

**Files:**
- Modify: `docs/stories/internal/STORY-OPS-2026-03-11-crawl4ai-local-install.story.md`
- Review: `apps/crawl4ai/README.md`
- Review: `apps/crawl4ai/pyproject.toml`
- Review: `apps/crawl4ai/Makefile`

- [x] Validar se o fluxo pode ser executado do zero por outro operador
- [x] Validar se a documentação separa claramente pré-requisitos, setup e troubleshooting
- [x] Validar se a story foi atualizada com os arquivos finais

### Task 5: Final Operational Handoff

**Owner:** `@devops`

**Files:**
- Review: `apps/crawl4ai/README.md`

- [x] Revisar se os comandos finais são seguros para execução local
- [x] Confirmar se não há dependência oculta de Docker
- [x] Publicar handoff operacional para uso do time

## Execution Order

1. `@sm` fecha a story
2. `@dev` cria o scaffold
3. `@dev` instala e valida localmente
4. `@qa` revisa a execução
5. `@devops` faz o handoff operacional

## Minimal Commands For Execution

```bash
cd apps/crawl4ai
make setup
make smoke
```

## Notes For Execution

- Resultado real da execucao:

```bash
make setup
make smoke
```

- Ambos os comandos passaram em 2026-03-11.
- Uma reinstalação limpa também passou em 2026-03-11 após o ajuste do runtime local.

- Se `crawl4ai-doctor` reportar problema de browser em outra maquina, executar:

```bash
python -m playwright install --with-deps chromium
```

- Não tentar integrar isso a um Turborepo raiz antes de existir `turbo.json` e workspace root formalizados.
- O runtime validado foi `crawl4ai==0.8.0`.
- O warning de `requests` foi eliminado com `chardet==5.2.0`.
