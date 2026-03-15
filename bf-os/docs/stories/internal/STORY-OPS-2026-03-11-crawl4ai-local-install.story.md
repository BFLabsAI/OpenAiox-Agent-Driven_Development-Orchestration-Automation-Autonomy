# Story: Crawl4AI Local Installation Plan For Apps

## Story ID
STORY-OPS-2026-03-11-CRAWL4AI-LOCAL-INSTALL

## Status
Done

## Priority
High

## Objective
Documentar um plano simples para instalar e rodar o `crawl4ai` localmente em `apps/crawl4ai`, sem Docker, alinhado ao padrão de apps Python já existente no BF-OS.

## Context
O repositório usa `apps/` para aplicações locais, incluindo pelo menos um serviço Python com `pyproject.toml`, `Makefile` e `README.md`. A análise do `crawl4ai` mostrou que ele é Python-first, depende de setup local de browser/Playwright e não precisa de Docker para o caso solicitado.

## Requirements

- [x] Existe uma story interna para rastrear o trabalho
- [x] Existe um plano simples em `docs/superpowers/plans/`
- [x] Existe documentação básica em `apps/crawl4ai/README.md`
- [x] As tarefas por agente necessário estão definidas
- [x] O fluxo considera instalação local, sem Docker

## Acceptance Criteria

- [x] O plano define pré-requisitos, sequência de instalação e validação
- [x] A documentação em `apps/crawl4ai/README.md` descreve setup local mínimo
- [x] Os agentes necessários foram limitados ao fluxo essencial
- [x] A app local foi instalada com Python `3.12`
- [x] `crawl4ai-setup`, `crawl4ai-doctor` e `make smoke` executaram com sucesso
- [x] A story contém checklist e file list atualizados

## File List

- `apps/apps-changelog.md`
- `apps/crawl4ai/.env.example`
- `apps/crawl4ai/.gitignore`
- `apps/crawl4ai/fixtures/index.html`
- `apps/crawl4ai/jobs/.gitkeep`
- `apps/crawl4ai/Makefile`
- `apps/crawl4ai/README.md`
- `apps/crawl4ai/pyproject.toml`
- `apps/crawl4ai/scripts/crawl_site_fit.py`
- `apps/crawl4ai/scripts/prepare_runtime.py`
- `apps/crawl4ai/scripts/save_job.py`
- `apps/crawl4ai/scripts/smoke_test.py`
- `docs/superpowers/plans/2026-03-11-crawl4ai-local-install.md`
- `docs/stories/internal/STORY-OPS-2026-03-11-crawl4ai-local-install.story.md`

## Notes

- O `crawl4ai` foi instalado localmente em `apps/crawl4ai` com Python `3.12`.
- A validação executada foi `crawl4ai-setup`, `crawl4ai-doctor` e `make smoke`.
- O fluxo foi revalidado com reinstalação limpa após ajustar o runtime local para `CRAWL4_AI_BASE_DIRECTORY=/tmp/bf-os-crawl4ai`.
- O smoke final usa fixture HTTP local, sem dependencia externa para validar o crawl.
- A recomendação operacional permanece Python `3.12` para reduzir risco de incompatibilidade em relação ao Python `3.14` do host.
- Em 2026-03-12, a revalidacao no host confirmou `make doctor` e `make smoke` com sucesso em `crawl4ai==0.8.0`.
- Em terminal sandboxado de agente, `doctor` e `smoke` podem falhar por restricao de processo/socket (`kill EPERM`, `PermissionError` ao bind local), sem indicar defeito real da app.
- O target `make setup` foi ajustado para reutilizar `.venv` existente, evitando falha desnecessaria em reexecucoes do setup.
- A app passou a incluir `apps/crawl4ai/jobs/` para persistir artefatos de crawl por execucao.
- O target `make save-job` e o script `scripts/save_job.py` permitem copiar saídas de `/tmp` para subpastas versionaveis dentro de `jobs/`.
- O target `make crawl-site` e o script `scripts/crawl_site_fit.py` permitem gerar um crawl `fit_markdown` e persisti-lo diretamente em `jobs/`.
