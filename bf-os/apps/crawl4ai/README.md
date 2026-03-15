# Crawl4AI

Guia basico para instalar e validar o `crawl4ai` localmente em `apps/crawl4ai`, sem Docker.

## Objetivo

Manter o `crawl4ai` como uma app Python isolada dentro de `apps/`, seguindo o padrao local do projeto para apps Python.

## Pre-requisitos

- Python `3.12`
- `uv` instalado
- Acesso local para instalar browser do Playwright

## Setup local

```bash
cd apps/crawl4ai
make setup
```

O comando `make setup` faz:

- cria `.venv` com Python `3.12`
- reutiliza a `.venv` existente, se ela ja estiver criada
- instala as dependencias do `pyproject.toml`
- prepara o runtime local em `/tmp/bf-os-crawl4ai`
- roda `crawl4ai-setup`
- roda `crawl4ai-doctor`
- nao exige `source .venv/bin/activate`

## Validacao end-to-end

```bash
cd apps/crawl4ai
make smoke
```

O smoke test sobe um fixture HTTP local e valida:

- sucesso da requisicao
- retorno em markdown
- presenca de titulo e URL final

## Comandos disponiveis

```bash
make setup
make doctor
make smoke
make save-job SOURCE_DIR=/tmp/crawl4ai-sejaumami JOB_NAME=sejaumami-site-fit
make crawl-site URL=https://sejaumami.com.br JOB_NAME=sejaumami-site-fit
```

Todos os comandos acima executam a partir do binario da propria `.venv`, sem ativar o ambiente no shell atual.

## Jobs persistidos no repo

Os artefatos de crawl podem ser persistidos dentro de `apps/crawl4ai/jobs/`, com uma subpasta nova por execucao.

Exemplo:

```bash
cd apps/crawl4ai
make save-job SOURCE_DIR=/tmp/crawl4ai-sejaumami JOB_NAME=sejaumami-site-fit
```

Isso cria uma pasta no formato `jobs/YYYYMMDD-HHMMSS-sejaumami-site-fit/` e copia os arquivos do job para dentro dela, junto de um `job.json` com metadados basicos da execucao.

## Crawl direto para jobs

Para gerar e salvar um crawl diretamente no repo, sem passar por um job temporario em `/tmp`:

```bash
cd apps/crawl4ai
make crawl-site URL=https://sejaumami.com.br JOB_NAME=sejaumami-site-fit
```

O comando:

- prepara o runtime local
- tenta descobrir URLs de `pages`, `posts` e `categories` via `wp-json` quando o site for WordPress
- executa o Crawl4AI com `fit_markdown`
- salva tudo em `jobs/YYYYMMDD-HHMMSS-<job-name>/`

Para um teste curto:

```bash
cd apps/crawl4ai
make crawl-site URL=https://sejaumami.com.br JOB_NAME=sejaumami-smoke MAX_URLS=3
```

## Observacao sobre sandbox

Se voce executar estes comandos dentro de um terminal sandboxado de agente, o `doctor` e o `smoke` podem falhar mesmo com a instalacao correta. Os sintomas tipicos sao:

- `BrowserType.launch ... Target page, context or browser has been closed`
- `kill EPERM` durante o fechamento do Chromium
- `PermissionError: [Errno 1] Operation not permitted` ao abrir o fixture HTTP local em `127.0.0.1`

Essas falhas sao do sandbox, nao do Crawl4AI. Para validacao operacional real, rode `make doctor` e `make smoke` no shell normal da maquina host.

## Se o browser falhar

```bash
cd apps/crawl4ai
./.venv/bin/python -m playwright install --with-deps chromium
make doctor
```

## Arquivos da app

- `.gitignore`
- `pyproject.toml`
- `Makefile`
- `.env.example`
- `fixtures/index.html`
- `scripts/prepare_runtime.py`
- `scripts/smoke_test.py`
- `README.md`

## Observacoes

- Nao usar Docker neste fluxo.
- O runtime local do Crawl4AI fica isolado via `CRAWL4_AI_BASE_DIRECTORY=/tmp/bf-os-crawl4ai`.
- O smoke foi fixado em um fixture HTTP local para evitar dependencia externa durante a validacao end-to-end.
- Nao assumir Turborepo na raiz atual do BF-OS, porque hoje nao existe `turbo.json` no workspace root.
- Para evitar injeção automatica de `source .../activate` no terminal do workspace, o projeto desativa `python.terminal.activateEnvironment` em `.vscode/settings.json`.
