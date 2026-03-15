# Plans Changelog

Registro operacional de criacao, alteracao e consolidacao de documentos em `docs/superpowers/plans/` neste workspace.

## Padrao de documentacao

Use este formato para novos registros neste arquivo.

**Timestamp**
- Sempre registrar data e hora no formato `YYYY-MM-DD HH:MM TZ`
- Exemplo: `2026-03-14 01:45 Europe/Berlin`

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
- Se a mudanca envolver planejamento + consolidacao + definicao de execucao do mesmo tema, manter no mesmo registro
- Se a mudanca envolver frentes nao relacionadas, criar registros separados

===============================================================================
Registro: Planejamento da Fase 1 do Demand Generation Control Plane
Timestamp: 2026-03-14 01:40 Europe/Berlin
===============================================================================

**Tipo**
- Planejamento estrategico-tecnico
- Consolidacao de arquitetura
- Definicao de banco e runtime
- Estruturacao de workstreams por lideranca
- Registro operacional em changelog

**Contexto**
- Foi solicitado um overview geral para transformar Meta Ads e Google Ads em uma operacao de demand generation gerenciavel por chat
- O escopo precisava considerar multiplos clientes, mais de 50 contas, e uso por `Claude Code`, `Codex` e `OpenClaw`
- O desenho precisava aproveitar runtime nativo do `OpenClaw`, incluindo `crons`, `functions` e jobs agendados
- Tambem foi necessario corrigir a ideia inicial de configuracao por variaveis de ambiente, movendo referencias operacionais para banco

**Arquivos criados**
- [2026-03-14-demand-generation-control-plane-phase1.md](/root/.openclaw/workspace/bf-os/docs/superpowers/plans/2026-03-14-demand-generation-control-plane-phase1.md)
- [2026-03-14-demand-generation-control-plane-agent-brief.md](/root/.openclaw/workspace/bf-os/docs/superpowers/plans/2026-03-14-demand-generation-control-plane-agent-brief.md)
- [changelog.md](/root/.openclaw/workspace/bf-os/docs/superpowers/plans/changelog.md)

**Arquivos alterados**
- [2026-03-14-demand-generation-control-plane-phase1.md](/root/.openclaw/workspace/bf-os/docs/superpowers/plans/2026-03-14-demand-generation-control-plane-phase1.md)

**Agentes afetados**
- `@aiox-master`
- `@dg-cmo`
- `@paid-media-lead`
- `@marketing-ops-planner`
- `@analytics-dashboard-lead`

**Skills afetadas**
- `metaads`
- `google-ads-scripts`
- `instagram-research`
- `remotion-ads`
- `nano-banana-pro-prompts-recommend-skill`

**Motivo**
- Formalizar a Fase 1 do control plane de demand generation
- Escolher a base tecnica correta para multi-conta e multi-plataforma
- Definir como Meta e Google devem convergir para um catalogo central, referencias de cliente e operacao por chat
- Preparar a execucao com backlog, divisao de ownership e runtime compativel com os ambientes principais

**Impacto**
- Foi consolidada a direcao de usar `PostgreSQL` como system of record
- Ficou formalizado que apenas credenciais raiz vivem em `.env`, enquanto referencias de clientes, contas, paginas, pixels, customers e demais IDs passam a viver no banco
- O plano agora trata `Claude Code`, `Codex` e `OpenClaw` como superficies oficiais
- O runtime de `OpenClaw` passou a ser requisito arquitetural explicito, com suporte a `crons`, `functions`, jobs de sync e snapshots diarios
- Foram adicionadas estruturas de `metrics_daily` e `daily_reports` para Meta e Google
- A divisao entre lideranca tecnica e estrategica foi convertida em workstreams executaveis

**Validacao**
- Leitura do estado atual de:
  - `bf-os/.agents/skills/metaads`
  - `bf-os/.agents/skills/google-ads-scripts`
  - `bf-os/.agents/skills/instagram-research`
  - `bf-os/.agents/skills/remotion-ads`
  - `bf-os/.agents/skills/nano-banana-pro-prompts-recommend-skill`
  - `bf-os/apps/hub-escala`
  - `bf-os/docs/stories/epics/epic-autonomous-paid-media-system`
- Conferencia dos agentes:
  - `@aiox-master`
  - `@dg-cmo`
  - `@paid-media-lead`
  - `@marketing-ops-planner`
- Revisao do padrao de changelog em [apps-changelog.md](/root/.openclaw/workspace/bf-os/apps/apps-changelog.md)

**Observacoes**
- O plano foi intencionalmente limitado a Fase 1: control plane de Meta + Google, referencia de clientes, sync, daily reports e operacao por chat
- Integracoes com criacao de assets e pesquisa de criativos ficaram posicionadas como camada seguinte, nao como bloqueio inicial
- O proximo passo natural e transformar este plano em stories tecnicas reais e schema inicial de Postgres
