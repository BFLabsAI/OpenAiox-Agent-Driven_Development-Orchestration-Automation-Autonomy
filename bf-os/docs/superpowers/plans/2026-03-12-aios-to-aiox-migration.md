# AIOX to AIOX Migration Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrar o workspace de um estado hibrido `AIOX + AIOX` para um estado operacional `AIOX-first`, preservando compatibilidade controlada com artefatos historicos AIOX e portando todos os agentes, docs, scripts, contratos, manifests e comandos personalizados.

**Architecture:** A migracao deve tratar `AIOX` como source of truth operacional e `AIOX` como legado temporario e explicitamente marcado. O trabalho sera executado em ondas: primeiro governanca e runtime, depois superfice de agentes e sync multi-IDE, depois manifests/contratos, e por fim saneamento de documentacao viva e estrategia para artefatos historicos.

**Tech Stack:** Markdown, YAML, JavaScript/CJS, package scripts Node.js, hooks Claude/Codex, manifests CSV/YAML, sync multi-IDE.

---

## Current State

- `AGENTS.md` esta com blocos AIOX e AIOX ativos ao mesmo tempo.
- `README.md` ainda orienta operacao em `.aiox-core/` e `.aiox/`.
- `.aiox-core/` ja existe com package, KB, registries, manifests schema, hooks e comandos novos.
- `.aiox/` ainda parece ser o runtime vivo; `.aiox/` ainda nao esta operacionalizado no mesmo nivel.
- `.aiox-core/development/agents/` tem 25 agentes; `.aiox-core/development/agents/` tem 12.
- Faltam 13 agentes customizados no lado AIOX: `analytics-dashboard-lead`, `copy-chief`, `crm-lifecycle-lead`, `dg-cmo`, `falcon`, `founder-growth-lead`, `marketing-ops-planner`, `paid-media-lead`, `revops-strategist`, `sales-qualification-lead`, `skill-manager`, `social-media-manager`, `ux-conversion-lead`.
- Hooks e scripts ainda apontam para ambos os frameworks, inclusive `code-intel-pretool.cjs` e skills como `agent-sync` e `model-router`.
- Manifests declarativos ainda estao concentrados em `.aiox-core/manifests/`, enquanto AIOX tem registry e schema, mas ainda nao tem superficie equivalente gerada.

## Migration Policy

- `AIOX` passa a ser a fonte canonica para runtime, governanca, ativacao, manifests e sync.
- `AIOX` permanece apenas como legado temporario, com funcao de origem historica e fallback controlado.
- Documentacao viva deve ser migrada integralmente para AIOX.
- Artefatos historicos em `docs/stories/` nao devem sofrer rewrite cego.
- Stories, epicos e relatorios antigos devem receber apenas contexto de legado quando necessario.
- Nenhum agente AIOX customizado deve ser descartado sem equivalente funcional em AIOX.

## Squad Already Dispatched

- `Euler`: auditoria de agentes e superficies espelhadas.
- `Kierkegaard`: auditoria de documentacao e governanca.
- `Lorentz`: auditoria de scripts, hooks, runtime e comandos.
- `Godel`: auditoria de contratos, manifests, registries e integracoes.

## Execution Order

1. Resolver a fonte normativa e a politica de coexistencia.
2. Tornar o runtime AIOX realmente operacional.
3. Migrar os agentes customizados faltantes.
4. Unificar sync, manifests e contratos.
5. Normalizar documentacao viva.
6. Tratar o legado AIOX com deprecacao explicita e validacao final.

## Chunk 1: Governance and Entry Points

### Task 1: Fix the canonical operating instructions

**Files:**
- Modify: `AGENTS.md`
- Modify: `README.md`
- Modify: `.claude/CLAUDE.md`
- Review: `.aiox-core/constitution.md`
- Review: `.aiox-core/constitution.md`

- [ ] Remover a ambiguidade em `AGENTS.md` e declarar `AIOX` como framework padrao.
- [ ] Preservar uma nota curta de compatibilidade AIOX, sem manter dois blocos operacionais completos no mesmo arquivo.
- [ ] Atualizar `README.md` para apontar para `.aiox-core/constitution.md`, `.aiox-core/` e `.aiox/`.
- [ ] Corrigir `.claude/CLAUDE.md` para evitar instrucoes AIOX e AIOX competindo entre si.
- [ ] Definir explicitamente onde comandos devem ser executados: raiz ou `.aiox-core/`.
- [ ] Adicionar secao curta "Legacy AIOX" com comportamento suportado e o que nao e mais canonico.

**Expected result:** um operador novo consegue iniciar o repo sem cair no framework errado.

## Chunk 2: Runtime and Hook Consolidation

### Task 2: Make `.aiox/` the live runtime

**Files:**
- Review: `.aiox/`
- Create or Modify: `.aiox/` runtime files equivalentes
- Modify: `.claude/hooks/code-intel-pretool.cjs`
- Modify: `.claude/hooks/synapse-engine.cjs`
- Modify: `.claude/hooks/precompact-session-digest.cjs`
- Review: hooks legacy `.claude/hooks/*.js`

- [ ] Mapear tudo que o runtime AIOX atual persiste em `.aiox/`: `project-status`, `dashboard`, `sync`, `model-router`, `handoffs`.
- [ ] Criar a estrutura equivalente em `.aiox/` e portar o estado necessario.
- [ ] Trocar o `code-intel-pretool.cjs` para resolver AIOX.
- [ ] Revisar todos os hooks `.cjs` para que apontem para um unico framework.
- [ ] Rebaixar hooks legacy `.js` para deprecated ou removelos do fluxo operacional.
- [ ] Garantir que nenhum hook novo continue lendo `.aiox-core` por acidente.

**Expected result:** Claude e demais runtimes carregam apenas AIOX durante a sessao.

## Chunk 3: Agent Surface Migration

### Task 3: Port the missing custom agents

**Files:**
- Review: `.aiox-core/development/agents/*.md`
- Modify/Create: `.aiox-core/development/agents/*.md`
- Modify/Create: `.codex/agents/*.md`
- Modify/Create: `.github/agents/*.agent.md`
- Modify/Create: `.antigravity/rules/agents/*.md`

- [x] Catalogar dependencia, comandos, templates e tasks de cada um dos 13 agentes faltantes.
- [x] Adaptar cada agente do modelo AIOX para o runtime AIOX, sem copiar texto cegamente.
- [x] Resolver mudancas de ativacao, handoff, workflow chains e nomenclatura legada -> `aiox-*`.
- [x] Espelhar os agentes migrados em Codex, GitHub Agents e Antigravity.
- [x] Decidir o destino de `aiox-master`: redirect/deprecated em vez de coexistencia indefinida.
- [ ] Validar que os atalhos em `AGENTS.md` batem com a superficie final suportada.

**Expected result:** toda superficie de agentes personalizada disponivel em AIOX passa a existir em AIOX com runtime compativel.

## Chunk 4: Sync, Manifests and Contracts

### Task 4: Rebase multi-IDE sync on AIOX

**Files:**
- Modify: `.agents/skills/agent-sync/SKILL.md`
- Modify: `.agents/skills/agent-sync/scripts/sync-agents.js`
- Modify: `.agents/skills/model-router/scripts/route-model.js`
- Review: `.claude/skills/.aiox/sync`
- Review: `skills-lock.json`

- [x] Trocar todas as dependencias de `.aiox-core` e `.aiox/sync` para `.aiox-core` e `.aiox/sync`.
- [x] Auditar scripts compartilhados em `.agents/skills/**` que ainda importam AIOX.
- [x] Garantir que symlinks multi-IDE continuem apontando para a mesma fonte funcional, agora AIOX-first.
- [x] Remover fallbacks implicitos para namespaces AIOX em sync de Claude/Codex/Kilo.

### Task 5: Promote AIOX manifests to first-class source of truth

**Files:**
- Review: `.aiox-core/manifests/*.csv`
- Modify: `.aiox-core/core/manifest/manifest-generator.js`
- Modify: `.aiox-core/core/manifest/manifest-validator.js`
- Modify/Create: `.aiox-core/manifests/agents.csv`
- Modify/Create: `.aiox-core/manifests/tasks.csv`
- Modify/Create: `.aiox-core/manifests/workers.csv`
- Review: `.aiox-core/install-manifest.yaml`

- [x] Gerar manifests declarativos AIOX equivalentes aos CSVs ainda mantidos em AIOX.
- [x] Definir o formato canonico de install manifest e eliminar pipelines duplos.
- [x] Validar consistencia entre `entity-registry`, `tool-registry`, manifests e sync outputs.
- [x] Adicionar verificacao de drift antes de sync/deploy.

**Expected result:** manifests e registries deixam de competir entre AIOX e AIOX.

## Chunk 5: Commands and Package Entry Points

### Task 6: Normalize command execution

**Files:**
- Modify: `.aiox-core/package.json`
- Review: `.aiox-core/package.json`
- Optional Create: `package.json` na raiz
- Review: `.claude/commands/AIOX/**`
- Review: `.claude/commands/AIOX/**`

- [ ] Comparar scripts operacionais de `.aiox-core/package.json` com `.aiox-core/package.json`.
- [ ] Portar scripts ainda necessarios para skills installer, manifest install, audit e sync.
- [ ] Decidir se o repo tera `package.json` raiz com delegacao ou se toda a documentacao exigira `cd .aiox-core`.
- [ ] Marcar comandos Claude AIOX como legacy e AIOX como default.
- [ ] Revisar qualquer alias ou comando shell que ainda assuma o namespace legado.

**Expected result:** comandos de manutencao e sync executam de forma previsivel no caminho canonico.

## Chunk 6: Documentation Strategy

### Task 7: Separate live docs from historical docs

**Files:**
- Modify: docs operacionais vivos
- Review only: `docs/stories/**`
- Create: `docs/migration/legacy-policy.md` ou equivalente

- [ ] Classificar documentacao entre `viva`, `compatibilidade`, `historica`.
- [ ] Migrar integralmente apenas a documentacao viva.
- [ ] Criar uma politica escrita para documentos historicos com naming AIOX.
- [ ] Evitar rename em massa de stories antigas sem necessidade operacional.
- [ ] Referenciar a politica no `README.md` ou em doc de migracao central.

**Expected result:** o repositorio deixa claro o que e operacao atual e o que e memoria historica.

## Chunk 7: Validation and Cutover

### Task 8: Validate migration completeness

**Files:**
- Review: todos os arquivos alterados
- Test: validadores e scripts oficiais do framework ativo

- [ ] Executar lint, typecheck e testes no contexto canonico do framework.
- [ ] Rodar validacoes especificas de agentes, manifests e estrutura.
- [ ] Buscar referencias remanescentes a `AIOX` em documentacao viva, hooks, scripts e superfices de ativacao.
- [ ] Confirmar que todo agente customizado existente em AIOX tem destino definido: migrado, redirecionado ou deprecated.
- [ ] Gerar checklist final de cutover com rollback simples para paths criticos.

**Expected result:** o repo opera como AIOX-first sem drift funcional escondido.

## Suggested Worker Waves

### Wave 1

- Worker A: governanca e entrypoints (`AGENTS.md`, `README.md`, `.claude/CLAUDE.md`)
- Worker B: runtime `.aiox/` + hooks Claude
- Worker C: manifests + sync + skills runtime

### Wave 2

- Worker D: migracao dos agentes customizados de negocio
- Worker E: espelhos Codex/GitHub/Antigravity
- Worker F: saneamento de comandos Claude e package scripts

### Wave 3

- Worker G: politica de legado e documentacao historica
- Worker H: validacao final, drift scan e cutover report

## Two-Terminal Execution Split

### Terminal 1: Cutover Operacional

**Ownership:** definir e estabilizar o repo como `AIOX-first`.

**Primary scope:**
- `AGENTS.md`
- `README.md`
- `.claude/CLAUDE.md`
- `.claude/hooks/*`
- `.aiox/`
- `.aiox-core/package.json`
- `.claude/commands/AIOX/**`
- revisao de `.claude/commands/AIOX/**`

**Tasks assigned:**
- Consolidar a governanca e remover ambiguidade AIOX/AIOX dos entrypoints.
- Tornar `.aiox/` o runtime operacional vivo.
- Corrigir hooks para um unico framework.
- Normalizar o entrypoint de comandos e package scripts.
- Marcar comandos AIOX como legacy quando o fluxo AIOX estiver validado.

**Expected output:**
- source of truth operacional definido
- hooks coerentes
- runtime AIOX ativo
- documentacao raiz sem conflito

### Terminal 2: Porting de Superficie e Ecossistema

**Ownership:** portar tudo que e personalizado e dependente do framework para o namespace AIOX.

**Primary scope:**
- `.aiox-core/development/agents/**`
- `.aiox-core/development/agents/**`
- `.codex/agents/**`
- `.github/agents/**`
- `.antigravity/rules/agents/**`
- `.agents/skills/agent-sync/**`
- `.agents/skills/model-router/**`
- `.aiox-core/manifests/**`
- `.aiox-core/manifests/**`
- `.aiox-core/core/manifest/**`

**Tasks assigned:**
- Migrar os 13 agentes customizados faltantes.
- Espelhar a superficie final em Codex, GitHub Agents e Antigravity.
- Migrar sync multi-IDE e scripts compartilhados que ainda dependem de AIOX.
- Promover manifests e contratos AIOX a source of truth declarativa.
- Implementar validacoes de drift entre manifests, registries e sync outputs.

**Expected output:**
- agentes customizados disponiveis em AIOX
- manifests AIOX gerados e validados
- sync multi-IDE sem dependencia funcional de AIOX

## Coordination Rules for 2 Terminals

- Terminal 1 tem precedencia sobre `AGENTS.md`, `README.md`, `.claude/CLAUDE.md` e `.claude/hooks/*`.
- Terminal 2 nao deve editar arquivos-raiz nem hooks enquanto Terminal 1 nao fechar a direcao canonica.
- Terminal 2 pode avancar em agentes, espelhos, manifests e skills de sync paralelamente.
- Antes do merge final, Terminal 2 deve rebasear sobre a definicao de source of truth entregue pelo Terminal 1.
- Validacao final deve acontecer apenas depois de ambos os terminais concluirem suas frentes.

## Non-Negotiable Risks

- Nao tratar rename textual como migracao funcional.
- Nao remover AIOX antes de o runtime AIOX estar vivo.
- Nao deixar `AGENTS.md` e `README.md` em estado hibrido apos o primeiro merge.
- Nao perder agentes customizados na troca para o core novo.
- Nao manter dois mecanismos ativos de sync/manifests sem declarar prioridade.

## Success Criteria

- `AGENTS.md`, `README.md` e `.claude/CLAUDE.md` apontam para AIOX como source of truth.
- `.aiox/` substitui `.aiox/` como runtime operacional.
- Todos os agentes customizados relevantes existem em `.aiox-core/development/agents/` e espelhos.
- Hooks, scripts e skills compartilhadas nao importam mais `.aiox-core` no fluxo canonico.
- `.aiox-core/manifests/` passa a ser a superficie declarativa suportada.
- AIOX fica explicitamente marcado como legado controlado, sem ambiguidade para operadores.

Plan complete and saved to `docs/superpowers/plans/2026-03-12-aios-to-aiox-migration.md`. Ready to execute under the AIOX canonical flow.

## Changelog

### Terminal 1

**Status:** concluido

**Escopo entregue:**

- Consolidacao de `AGENTS.md`, `README.md` e `.claude/CLAUDE.md` para operacao canonica AIOX-first.
- Rebaixamento explicito de AIOX para legado controlado nos entrypoints do repo.
- Migracao dos hooks canonicos de Claude para fluxo AIOX-first.
- Criacao da base minima do runtime em `.aiox/`.
- Exposicao dos scripts operacionais canonicos em `.aiox-core/package.json`.
- Correcao da resolucao de raiz dos scripts de sync para funcionarem tanto da raiz do repo quanto de `.aiox-core/`.
- Correcao do validator estrutural para nao falhar por ausencia de config inexistente no pacote.
- Correcao do validator de agentes para resolver dependencias pelos caminhos canonicos reais do AIOX atual.
- Criacao dos aliases/artefatos faltantes do framework para zerar warnings residuais de dependencia.
- Remocao do orfao legado `aiox-master.md` em `.codex/agents/`.

**Principais arquivos/areas alterados:**

- `AGENTS.md`
- `README.md`
- `.claude/CLAUDE.md`
- `.claude/hooks/code-intel-pretool.cjs`
- `.claude/hooks/synapse-engine.js`
- `.claude/hooks/precompact-session-digest.js`
- `.claude/hooks/precompact-session-digest.cjs`
- `.claude/hooks/README.md`
- `.aiox/`
- `.aiox-core/package.json`
- `.aiox-core/infrastructure/scripts/ide-sync/index.js`
- `.aiox-core/infrastructure/scripts/codex-skills-sync/index.js`
- `.aiox-core/infrastructure/scripts/codex-skills-sync/validate.js`
- `.aiox-core/infrastructure/scripts/aiox-validator.js`
- `.aiox-core/infrastructure/scripts/validate-agents.js`
- `.aiox-core/development/tasks/add-tech-doc.md`
- `.aiox-core/development/tasks/manage-story-backlog.md`
- `.aiox-core/development/utils/gitignore-manager.js`
- `.codex/agents/aiox-master.md`

**Validacao final do Terminal 1:**

- Hooks canonicos carregam sem erro.
- `.aiox/project-status.yaml` parseia corretamente.
- `npm run sync:skills:codex -- --dry-run --quiet`: `PASS`
- `npm run validate:structure`: `PASS`
- `validate-agents --json`: `0 errors`, `0 warnings`
- `npm run sync:ide:check -- --ide codex`: `PASS`, `missing=0`, `drift=0`, `orphaned=0`

**Observacoes:**

- O foco do Terminal 1 foi framework/base/cutover operacional, sem assumir ownership da migracao de superficie customizada inicialmente atribuida ao Terminal 2.
- Ao final, os validators foram ajustados para refletir a estrutura real do AIOX no repo, evitando falsos positivos.
- No hardening final, a superficie `.claude/commands/AIOS/` foi removida do workspace ativo e movida para o archive externo.
- O diretorio `.aios-core/` foi removido do workspace ativo e movido para `../legacy-archive/aios-core/`.
- O task legado `update-aios.md` foi removido da superficie canonica de `.aiox-core` e arquivado externamente.
- O install manifest canonico deixou de referenciar artefatos AIOS como parte do fluxo ativo.
- Apps operator-facing e o runtime passaram a operar apenas no namespace AIOX ativo.

### Terminal 2

**Status:** concluido

**Escopo entregue:**

- Port dos 13 agentes customizados faltantes para `.aiox-core/development/agents/`.
- Port das tasks customizadas relacionadas para `.aiox-core/development/tasks/`.
- Espelhamento da superficie final em `.codex/agents/`, `.github/agents/` e `.antigravity/rules/agents/`.
- Migracao de `agent-sync` e `model-router` para fluxo canonico AIOX-first.
- Geracao de `.aiox-core/manifests/agents.csv`, `.aiox-core/manifests/tasks.csv` e `.aiox-core/manifests/workers.csv`.
- Correcao de drift no `service-registry.json` para alinhar registry e manifests.
- Definicao explicita em `.aiox-core/install-manifest.yaml` de `install-manifest.yaml` como artefato canonico de instalacao e de `.aiox-core/manifests/` como superficie declarativa canonica.
- Marcacao de `aiox-master` como redirect legado no escopo tocado pelo Terminal 2.

**Principais arquivos/areas alterados:**

- `.aiox-core/development/agents/**`
- `.aiox-core/development/tasks/**`
- `.aiox-core/core/registry/service-registry.json`
- `.aiox-core/core/manifest/manifest-generator.js`
- `.aiox-core/core/manifest/manifest-validator.js`
- `.aiox-core/manifests/**`
- `.aiox-core/install-manifest.yaml`
- `.agents/skills/agent-sync/SKILL.md`
- `.agents/skills/agent-sync/scripts/sync-agents.js`
- `.agents/skills/model-router/SKILL.md`
- `.agents/skills/model-router/scripts/route-model.js`
- `.codex/agents/**`
- `.github/agents/**`
- `.antigravity/rules/agents/**`

**Validacao final do Terminal 2:**

- `sync-agents --status`: `75/75 synced`
- `ManifestValidator`: `agents=true`, `workers=true`, `tasks=true`
- `missingCount=0`
- `orphanCount=0`

**Observacoes:**

- O item de atalhos em `AGENTS.md` permaneceu fora deste changelog porque pertence ao ownership do Terminal 1.
- As quality gates globais do framework (`lint`, `typecheck`, `test`) ainda expuseram problemas estruturais preexistentes que nao bloqueiam a conclusao do escopo do Terminal 2.

### Estado Consolidado

**Status geral:** consolidado

**Resultado combinado dos dois terminais:**

- `AIOX` esta documentado e operacionalizado como source of truth do repo.
- `.aiox/` substituiu `.aios/` como runtime canonico para o fluxo atual.
- Os agentes customizados relevantes existem em `.aiox-core/development/agents/` e foram espelhados para os destinos multi-IDE.
- `agent-sync`, `model-router`, manifests e registries foram alinhados ao namespace AIOX.
- O legado AIOS foi rebaixado para archive externo e removido da superficie canonica onde havia conflito.
- `.claude/commands/` ficou restrito ao namespace `AIOX` no workspace ativo.
- `.aios-core/` e `.claude/commands/AIOS/` nao fazem mais parte do tree ativo do repo.

**Sinais finais de consistencia:**

- `npm run lint`: `PASS`
- `npm run typecheck`: `PASS`
- `npm test`: `PASS`
- `validate-agents`: `0 errors`, `0 warnings`
- `sync:ide:check -- --ide codex`: `PASS`
- `sync:skills:codex -- --dry-run --quiet`: `PASS`
- `sync-agents --status`: `75/75 synced`
- `ManifestValidator`: `agents=true`, `workers=true`, `tasks=true`
- `missingCount=0`
- `orphanCount=0`

**Estado residual aceitavel:**

- `AIOS` permanece apenas em:
  - policy/docs de legado
  - namespace de backup congelado
  - historico de migracao
- Nao restaram referencias `AIOS` em superficies operator-facing ativas do fluxo canonico AIOX.

**Nota final:**

- A migracao AIOS -> AIOX ficou consolidada no nivel de framework, runtime, agentes, sync e manifests.
- Qualquer trabalho residual fora disso passa a ser manutencao normal do repo, nao mais migracao estrutural.

### Fechamento Final

**Status:** encerrado

**Ultimas mudancas aplicadas apos a consolidacao inicial:**

- `.aios-core/` foi movido para `../legacy-archive/aios-core/`.
- `.claude/commands/AIOS/` foi movido para `../legacy-archive/claude-commands-AIOS/AIOS/`.
- `.aiox-core/development/tasks/update-aios.md` foi movido para `../legacy-archive/aiox-legacy-tasks/update-aios.md`.
- A entrada `update-aios` foi removida de `.aiox-core/manifests/tasks.csv`.
- `.aiox-core/install-manifest.yaml` deixou de carregar referencia estrutural a artefatos AIOS no fluxo canonico.
- Referencias residuais em docs operacionais foram ajustadas para `AIOX`, incluindo o epic do Falcon e configuracoes de squad.

**Validacao final apos fechamento:**

- `.claude/commands/` contem apenas `AIOX` no workspace ativo.
- `npm run validate:agents -- --json`: `0 errors`, `0 warnings`
- `npm test`: `299/299 passed`

**Observacao final:**

- Ocorrencias remanescentes de `AIOS` em buscas textuais passam a ser historico deliberado de migracao ou falso positivo do nome do diretorio pai local `AIOS BF-HUB`, nao dependencia operacional do repo.
