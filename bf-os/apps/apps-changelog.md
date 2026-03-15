# Apps Changelog

Registro operacional de criacao, alteracao, instalacao e validacao de aplicacoes dentro de `apps/` neste workspace.

## Padrao de documentacao

Use este formato para novos registros neste arquivo.

**Timestamp**
- Sempre registrar data e hora no formato `YYYY-MM-DD HH:MM TZ`
- Exemplo: `2026-03-11 14:10 America/Fortaleza`

**Divisor de registro**
- Cada novo bloco principal de mudanca deve comecar com este divisor:

```text
===============================================================================
Registro: <titulo curto da mudanca>
Timestamp: <YYYY-MM-DD HH:MM TZ>
===============================================================================
```

**Estrutura minima recomendada**
- `Tipo`
- `Contexto`
- `Arquivos criados`
- `Arquivos alterados`
- `Agentes afetados`
- `Skills afetadas`
- `Motivo`
- `Impacto`
- `Validacao`
- `Observacoes`

**Regra de granularidade**
- Um registro por change set coerente
- Se a mudanca envolver scaffold + setup + validacao da mesma app, manter no mesmo registro
- Se a mudanca envolver apps diferentes, criar registros separados

===============================================================================
Registro: Implementacao local do Crawl4AI em apps
Timestamp: 2026-03-11 14:10 America/Fortaleza
===============================================================================

**Tipo**
- Nova app Python em `apps/`
- Scaffold operacional
- Instalacao local sem Docker
- Validacao end-to-end
- Documentacao e rastreabilidade

**Contexto**
- O workspace nao possui `turbo.json` nem workspace root formalizado para Turborepo na raiz
- O `crawl4ai` precisava ser instalado localmente em `apps/`, seguindo o padrao de apps Python ja existente no projeto
- A implementacao precisou lidar com setup de browser, runtime local e smoke test controlado

**Arquivos criados**
- [apps/crawl4ai/.env.example](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/apps/crawl4ai/.env.example)
- [apps/crawl4ai/.gitignore](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/apps/crawl4ai/.gitignore)
- [apps/crawl4ai/fixtures/index.html](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/apps/crawl4ai/fixtures/index.html)
- [apps/crawl4ai/Makefile](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/apps/crawl4ai/Makefile)
- [apps/crawl4ai/pyproject.toml](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/apps/crawl4ai/pyproject.toml)
- [apps/crawl4ai/scripts/prepare_runtime.py](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/apps/crawl4ai/scripts/prepare_runtime.py)
- [apps/crawl4ai/scripts/smoke_test.py](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/apps/crawl4ai/scripts/smoke_test.py)
- [apps/apps-changelog.md](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/apps/apps-changelog.md)

**Arquivos alterados**
- [apps/crawl4ai/README.md](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/apps/crawl4ai/README.md)
- [docs/stories/internal/STORY-OPS-2026-03-11-crawl4ai-local-install.story.md](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/docs/stories/internal/STORY-OPS-2026-03-11-crawl4ai-local-install.story.md)
- [docs/superpowers/plans/2026-03-11-crawl4ai-local-install.md](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/docs/superpowers/plans/2026-03-11-crawl4ai-local-install.md)

**Agentes afetados**
- `@aiox-master`
- `@sm`
- `@dev`
- `@qa`
- `@devops`

**Skills afetadas**
- `writing-plans`
- `project-planner`

**Motivo**
- Disponibilizar o `crawl4ai` como app local dentro de `apps/`
- Evitar Docker no fluxo solicitado
- Deixar o setup repetivel, com documentacao simples e validacao real

**Impacto**
- O workspace agora possui uma app dedicada para `crawl4ai`
- O setup local foi padronizado com `make setup`, `make doctor` e `make smoke`
- O smoke test nao depende mais de URL externa, usando fixture HTTP local
- O runtime do Crawl4AI ficou isolado via `CRAWL4_AI_BASE_DIRECTORY=/tmp/bf-os-crawl4ai`
- O warning recorrente do `requests` foi removido com pin de `chardet<6`

**Validacao**
- `cd apps/crawl4ai && make setup`
- `cd apps/crawl4ai && make doctor`
- `cd apps/crawl4ai && make smoke`
- Reinstalacao limpa revalidada com sucesso

**Observacoes**
- O runtime validado foi `crawl4ai==0.8.0`
- O host continua em Python `3.14`, mas a app foi fixada em Python `3.12`
- A raiz do BF-OS continua sem Turborepo operacional; a integracao foi feita como app Python isolada
