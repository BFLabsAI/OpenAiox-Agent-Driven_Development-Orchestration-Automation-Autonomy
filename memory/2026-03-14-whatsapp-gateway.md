# Session: 2026-03-14 00:49:33 UTC

- **Session Key**: agent:main:main
- **Session ID**: 5db65a80-1bda-4ca0-b4b0-00bd13833637
- **Source**: webchat

## Conversation Summary

user: System: [2026-03-13 22:52:38 GMT+1] WhatsApp gateway connected.
System: [2026-03-13 23:24:38 GMT+1] WhatsApp gateway disconnected (status 499)
System: [2026-03-13 23:24:41 GMT+1] WhatsApp gateway connected.

Sender (untrusted metadata):
```json
{
  "label": "openclaw-control-ui",
  "id": "openclaw-control-ui"
}
```

[Sat 2026-03-14 00:02 GMT+1] e ai jovem
assistant: [[reply_to_current]] E aí, meu velho 😄 tudo certo por aí?  
   
Tô por aqui já, o que mandamos hoje?
user: System: [2026-03-14 00:58:07 GMT+1] WhatsApp gateway connected.

Sender (untrusted metadata):
```json
{
  "label": "openclaw-control-ui",
  "id": "openclaw-control-ui"
}
```

[Sat 2026-03-14 01:38 GMT+1] fala brother, tu ja viu o que nosso time ta construindo enquanto planejamos aqui? eles divulgaram agora no backoffice em superpowers plans o projeto de demand generation control pannel, um doc de briefing e o plano geral da fase um hehe da uma olhada ai, me diz o que tu acha
assistant: [[reply_to_current]] Vi sim mentalmente, mas não tenho acesso direto ao teu backoffice daqui — vou precisar que tu me mande pelo menos um dos três pra começar a jogar sério:

- o link do **projeto** do demand generation control panel  
- ou o **doc de briefing**  
- ou o **plano geral da fase 1** (pode ser copy/paste ou export em texto/pdf)

Assim que tu mandar, eu faço:
1. Resumo rápido em linguagem de humano (sem corporativês)
2. Te digo o que tá forte, o que tá fraco e o que tá faltando
3. Sugiro melhoria concreta: fluxos, métricas, naming, narrativa, etc.

Se quiser agilizar, manda:  
- Qual é o *objetivo real* pra ti (ex: “quero controlar o motor de leads da empresa em um lugar só”, “quero saber se growth tá funcionando sem depender de ninguém”)  
- O que mais te **incomoda hoje** na forma que o demand gen funciona (ou não funciona) aí.
user: Sender (untrusted metadata):
```json
{
  "label": "openclaw-control-ui",
  "id": "openclaw-control-ui"
}
```

[Sat 2026-03-14 01:43 GMT+1] cara veja dentro da pasta docs/superpowers/plans/demand generation
assistant: [[reply_to_current]] Show, era exatamente esse tipo de coisa que eu queria ver 👀

Aqui do meu lado eu tentei abrir  
`docs/superpowers/plans/demand generation`  
dentro do workspace do OpenClaw, mas essa pasta/arquivo não existe nesse path (pelo menos não com esse nome exato).

Pode ser algumas coisas:
- o repo do backoffice não tá clonado nesse workspace
- ou tá em outro diretório tipo `apps/backoffice/...`
- ou o nome da pasta tá ligeiramente diferente (`demand-generation`, `demand_generation`, etc.)

Me dá um desses caminhos que tu vê aí no teu código/backoffice e eu consigo achar daqui:

1. O path completo que aparece pra ti (por exemplo:  
   `apps/backoffice/docs/superpowers/plans/demand-generation`  
   ou o que for), **ou**
2. Copia/cola aqui o conteúdo do doc principal (briefing ou plano fase 1), **ou**
3. Se tiver no GitHub, manda o link do arquivo/pasta.

Assim que eu tiver o texto, eu:
- faço um raio-x da fase 1  
- resumo o racional  
- aponto gaps (métricas, ownership, integração com resto do stack)  
- e sugiro upgrades pra ficar na vibe “control panel de motor de demanda” mesmo, não só mais um doc bonito.
user: Sender (untrusted metadata):
```json
{
  "label": "openclaw-control-ui",
  "id": "openclaw-control-ui"
}
```

[Sat 2026-03-14 01:49 GMT+1] mano, quero que tu leia com calma dois docs que o time acabou de subir e me
 devolva isso mastigado, direto e sem enrolação:

 1) resumo executivo em até 10 bullets (o que importa de verdade)
 2) top 10 riscos técnicos reais (sem risco genérico)
 3) plano de execução de 2 semanas com prioridade, owner e dependências
 4) checklist de go-live da fase 1

 arquivos:
 - /root/.openclaw/workspace/docs/superpowers/plans/2026-03-14-demand-
 generation-control-plane-agent-brief.md
 - /root/.openclaw/workspace/docs/superpowers/plans/2026-03-14-demand-
 generation-control-plane-phase1.md

foda demais ne velho, o que achou?
assistant: É muito foda, velho. Isso aqui é literalmente o “motor de mídia” da empresa virando sistema operacional. Bora por partes:

---

## 1) Resumo executivo em até 10 bullets (o que importa de verdade)

1. Vamos ter um **control plane único** pra Meta Ads + Google Ads, atendendo 50+ contas, com chat + UI em cima do mesmo cérebro.
2. **Postgres vira o sistema de registro** de tudo (clientes, contas, campanhas, métricas, ações, syncs); SQLite do `metaads` vira só ponte de migração.
3. **Nada de ID em `.env` por cliente**: só credenciais raiz (Meta/Google); todos os clientes, contas, páginas, pixels e customers vêm do sync pro DB.
4. O operador vai poder dizer “cliente X” e o sistema resolve: contas, páginas, pixels, MCC/customer, defaults, sem ninguém caçando ID em painel.
5. **Conectores por plataforma** (Meta, Google) plugados num **núcleo de serviços**: resolução de contexto, sync, ações, relatórios, audit log.
6. **Snapshots diários de performance** (por conta, campanha, etc.) em tabelas próprias, pra responder perguntas no chat sem bater na API toda hora.
7. OpenClaw entra como **runtime de primeira classe**: cron, functions, jobs de sync, reports e ações rodando em background de forma auditável.
8. Fase 1 foca em: **Meta + Google + DB + referências + operações de gestão** (listar, selecionar, ver performance, pausar/retomar), nada de travar em criativo.
9. Tem um split claro de liderança: `@aiox-master` (arquitetura), `@dg-cmo` (modelo operacional), `@paid-media-lead` (regra de jogo de mídia), `@marketing-ops-planner` (sequenciamento e runbook).
10. Definition of Done da fase 1: operador consegue **listar clientes, selecionar cliente, ver resumo, listar campanhas, pausar/retomar, ver histórico de ações e sync**, tudo igual em Claude Code, Codex e OpenClaw.

---

## 2) Top 10 riscos técnicos reais (sem risco genérico)

1. **Meta ainda muito colado em SQLite**
O `metaads` hoje assume SQLite como verdade. Se a extração pra um conector limpo atrasar, a gente fica com dois “sources of truth” competindo (SQLite x Postgres) e drift de dados.

2. **Modelos de dados de Meta e Google friccionando o schema canônico**
Diferenças feias (ex: conversões, hierarquia MCC, tipos de campanhas, métricas) podem fazer o schema canônico ficar ou genérico demais (perde poder) ou cheio de exceção platform-specific espalhada.

3. **Referências de cliente virando gambiarra**
Se alias e defaults não forem muito bem definidos (slug, alias, workspace por plataforma), vamos ter cliente com 3 nomes diferentes e operador vendo comportamento inconsistente por superfície (chat vs UI).

4. **Ações de mídia perigosas demais pra a maturidade da camada de aprovação**
Se o executor de ação (pause/resume) ficar pronto antes de termos approval matrix + guardrails implementados, abre janela real de “pausei a campanha errada da clínica errada”.

5. **Syncs demorados ou frágeis**
Full sync + update-sync de 50+ contas podem explodir: limites de API, timeouts, jobs não idempotentes. Sem `sync_state` e `sync_jobs` bem desenhados, qualquer erro vira caos ou full-resync caro.

6. **Jobs OpenClaw mal isolados do chat**
Se cron/functions reusarem código com side-effects de chat (memória, prompts, coisas interativas), dá bug sutil: job tentando “conversar”, estado estranho, ou job quebrando porque espera contexto de conversa.

7. **Schema crescendo demais sem governança**
Com `metadata_json` em tudo, é fácil virar um “dump de JSON” sem contratos, o que quebra reporting, BI, e a previsibilidade de queries do control plane.

8. **Latência e consistência entre snapshots e live data**
Se o operador puder perguntar “hoje/agora” mas o sistema responder só com snapshot de “ontem” sem deixar explícito, isso gera decisão ruim por causa de dados defasados (principalmente para contas sensíveis).

9. **Multi-superfície com comportamentos diferentes**
Claude Code, Codex e OpenClaw precisam falar o mesmo “dialeto” de comando. Se a gramática não for centralizada, cada superfície vai ter um jeito próprio de pedir a mesma coisa → suporte e UX viram inferno.

10. **Migração parcial de clientes para o novo modelo**
Se algumas contas ainda dependerem de `.env` e outras do DB, o operador não sabe quando está usando o sistema velho ou novo. Risco real de “cliente VIP” ficar esquecido na camada antiga.

---

## 3) Plano de execução de 2 semanas (com prioridade, owner e dependências)

Pensando em sprint de 2 semanas bem agressiva, focando em **foundation + primeiro loop Meta funcional**:

### Semana 1 – Foundation + Meta Connector base

**P0 – Arquitetura e DB base**

1. **Definir e versionar schema Postgres canônico (tabelas core)**
- Tabelas mínimas: `clients`, `platform_connections`, `client_platform_workspaces`, `platform_entities`, `sync_state`, `sync_jobs`, `metrics_daily`, `daily_reports`, `action_requests`, `action_logs`, `reference_aliases`.
- **Owner:** `@aiox-master`
- **Deps:** nenhuma.
- **Saída:** migrations rodando em `CONTROL_PLANE_DB_URL` + doc mínimo.

2. **Definir contrato de conector (Meta + Google)**
- Interface clara: `validate_auth`, `discover_accounts`, `sync_entities`, `fetch_metrics`, `execute_action`.
- **Owner:** `@aiox-master`
- **Deps:** schema básico definido.

3. **Contrato de runtime multi-superfície (Claude/Codex/OpenClaw)**
- Definir formato de “request/response” pro control plane + como surfaces chamam (função, skill, endpoint).
- **Owner:** `@aiox-master`
- **Deps:** nenhuma, mas usa schema/conector como referência.

**P0 – Modelo operacional (em paralelo)**

4. **Taxonomia de cliente e referências**
- Slugs, aliases, regras pra `reference_aliases` (tipo `itarget`, `cliente-X-meta`, etc.).
- **Owner:** `@dg-cmo`
- **Deps:** estrutura de `clients` + `reference_aliases` desenhada.

5. **Primeiro rascunho da approval matrix de ações**
- Quais ações são “safe” (ex: listar, ver daily), quais exigem aprovação (pause/resume em contas sensíveis).
- **Owner:** `@dg-cmo` + `@paid-media-lead`
- **Deps:** nenhuma.

**P1 – Meta refactor start**

6. **Extrair `metaads` para seguir o novo contrato de conector (v1)**
- Criar `meta_connector` separado da parte que hoje fala direto com SQLite.
- No fim da semana: pelo menos `validate_auth` + `discover_accounts` funcionando.
- **Owner:** `@aiox-master`
- **Deps:** contrato de conector definido (task 2).

---

### Semana 2 – Meta sync → Postgres + loop de operações básico

**P0 – Meta → Postgres**

7. **Implementar Meta full sync para Postgres**
- Preencher `platform_connections`, `client_platform_workspaces`, `platform_entities`, `reference_aliases`.
- Rodando como job único (CLI/script ou função) com log em `sync_jobs`/`sync_state`.
- **Owner:** `@aiox-master`
- **Deps:** schema pronto (1), conector (6).

8. **Implementar Meta update-sync (portfólio incremental)**
- Detectar novos/retirados/renomeados; atualizar `sync_state`.
- **Owner:** `@aiox-master`
- **Deps:** full sync (7).

9. **Serviço de resolução de referência de cliente**
- Endpoint/função: input: string/autocomplete (“cliente X”), output: objeto `context` com client + workspaces + defaults Meta.
- **Owner:** `@aiox-master` + `@dg-cmo`
- **Deps:** schema, full sync, taxonomia de cliente (4).

**P0 – Loop operacional Meta fase 1**

10. **Definir gramática de comandos de chat para Meta**
- Mínimo:
- `lista clientes`
- `seleciona cliente <ref>`
- `resumo diario do cliente <ref>`
- `listar campanhas`
- `pausar campanha <nome/id> do cliente <ref>`
- **Owner:** `@dg-cmo` + `@paid-media-lead`
- **Deps:** referência de cliente (9).

11. **Implementar serviço de snapshot diário Meta → `metrics_daily` + `daily_reports`**
- Job POC: puxa ontem, salva os summaries.
- **Owner:** `@aiox-master` + `analytics-dashboard-lead` (se já ativo)
- **Deps:** conector Meta, schema.

12. **Primeiro executor de ação “safe-ish”: pause/resume campanha Meta**
- Com logs em `action_requests` + `action_logs` e checagem básica da approval matrix.
- **Owner:** `@aiox-master` + `@paid-media-lead`
- **Deps:** approval matrix (5), conector, referência de cliente (9).

**P1 – OpenClaw runtime**

13. **Wire mínimo com OpenClaw (cron + function entrypoints)**
- 1 cron POC: roda Meta daily snapshot.
- 1 function POC: dispara Meta full sync on-demand.
- **Owner:** `@marketing-ops-planner` + `@aiox-master`
- **Deps:** jobs de sync/report (7, 11).

Se isso cabe justo em 2 semanas? Sim, mas é sprint agressiva. O mais crítico é sair com **Meta funcionando end-to-end**: sync → referência → summary → pause/resume, nem que Google fique só mapeado e não implementado ainda.

---

## 4) Checklist de go-live da Fase 1

**Infra & DB**

- [ ] `CONTROL_PLANE_DB_URL` apontando pra Postgres estável (prod ou prod-like).
- [ ] Migrations aplicadas com sucesso em ambiente de produção/preview.
- [ ] Healthcheck de DB e encriptação (`ENCRYPTION_KEY`) configurados.

**Conectores & Credenciais**

- [ ] `META_ADS_ACCESS_TOKEN` e credenciais Meta validadas via `validate_auth`.
- [ ] (Opcional, se já entrar) Credenciais Google Ads também validadas.
- [ ] `platform_connections` populada com pelo menos 1 conexão de Meta válida.
- [ ] Logs de erro das validações de auth sendo persistidos e visíveis.

**Sync**

- [ ] Meta full sync roda até o fim sem erro crítico para o portfólio alvo.
- [ ] `client_platform_workspaces` preenchida com todos os clientes de teste/piloto.
- [ ] `platform_entities` contém
assistant: [[reply_to_current]] É muito foda, velho. Isso aqui é literalmente o “motor de mídia” da empresa virando sistema operacional. Bora por partes:

---

## 1) Resumo executivo em até 10 bullets (o que importa de verdade)

1. Vamos ter um **control plane único** pra Meta Ads + Google Ads, atendendo 50+ contas, com chat + UI em cima do mesmo cérebro.
2. **Postgres vira o sistema de registro** de tudo (clientes, contas, campanhas, métricas, ações, syncs); SQLite do `metaads` vira só ponte de migração.
3. **Nada de ID em `.env` por cliente**: só credenciais raiz (Meta/Google); todos os clientes, contas, páginas, pixels e customers vêm do sync pro DB.
4. O operador vai poder dizer “cliente X” e o sistema resolve: contas, páginas, pixels, MCC/customer, defaults, sem ninguém caçando ID em painel.
5. **Conectores por plataforma** (Meta, Google) plugados num **núcleo de serviços**: resolução de contexto, sync, ações, relatórios, audit log.
6. **Snapshots diários de performance** (por conta, campanha, etc.) em tabelas próprias, pra responder perguntas no chat sem bater na API toda hora.
7. OpenClaw entra como **runtime de primeira classe**: cron, functions, jobs de sync, reports e ações rodando em background de forma auditável.
8. Fase 1 foca em: **Meta + Google + DB + referências + operações de gestão** (listar, selecionar, ver performance, pausar/retomar), nada de travar em criativo.
9. Tem um split claro de liderança: `@aiox-master` (arquitetura), `@dg-cmo` (modelo operacional), `@paid-media-lead` (regra de jogo de mídia), `@marketing-ops-planner` (sequenciamento e runbook).
10. Definition of Done da fase 1: operador consegue **listar clientes, selecionar cliente, ver resumo, listar campanhas, pausar/retomar, ver histórico de ações e sync**, tudo igual em Claude Code, Codex e OpenClaw.

---

## 2) Top 10 riscos técnicos reais (sem risco genérico)

1. **Meta ainda muito colado em SQLite**  
   O `metaads` hoje assume SQLite como verdade. Se a extração pra um conector limpo atrasar, a gente fica com dois “sources of truth” competindo (SQLite x Postgres) e drift de dados.

2. **Modelos de dados de Meta e Google friccionando o schema canônico**  
   Diferenças feias (ex: conversões, hierarquia MCC, tipos de campanhas, métricas) podem fazer o schema canônico ficar ou genérico demais (perde poder) ou cheio de exceção platform-specific espalhada.

3. **Referências de cliente virando gambiarra**  
   Se alias e defaults não forem muito bem definidos (slug, alias, workspace por plataforma), vamos ter cliente com 3 nomes diferentes e operador vendo comportamento inconsistente por superfície (chat vs UI).

4. **Ações de mídia perigosas demais pra a maturidade da camada de aprovação**  
   Se o executor de ação (pause/resume) ficar pronto antes de termos approval matrix + guardrails implementados, abre janela real de “pausei a campanha errada da clínica errada”.

5. **Syncs demorados ou frágeis**  
   Full sync + update-sync de 50+ contas podem explodir: limites de API, timeouts, jobs não idempotentes. Sem `sync_state` e `sync_jobs` bem desenhados, qualquer erro vira caos ou full-resync caro.

6. **Jobs OpenClaw mal isolados do chat**  
   Se cron/functions reusarem código com side-effects de chat (memória, prompts, coisas interativas), dá bug sutil: job tentando “conversar”, estado estranho, ou job quebrando porque espera contexto de conversa.

7. **Schema crescendo demais sem governança**  
   Com `metadata_json` em tudo, é fácil virar um “dump de JSON” sem contratos, o que quebra reporting, BI, e a previsibilidade de queries do control plane.

8. **Latência e consistência entre snapshots e live data**  
   Se o operador puder perguntar “hoje/agora” mas o sistema responder só com snapshot de “ontem” sem deixar explícito, isso gera decisão ruim por causa de dados defasados (principalmente para contas sensíveis).

9. **Multi-superfície com comportamentos diferentes**  
   Claude Code, Codex e OpenClaw precisam falar o mesmo “dialeto” de comando. Se a gramática não for centralizada, cada superfície vai ter um jeito próprio de pedir a mesma coisa → suporte e UX viram inferno.

10. **Migração parcial de clientes para o novo modelo**  
    Se algumas contas ainda dependerem de `.env` e outras do DB, o operador não sabe quando está usando o sistema velho ou novo. Risco real de “cliente VIP” ficar esquecido na camada antiga.

---

## 3) Plano de execução de 2 semanas (com prioridade, owner e dependências)

Pensando em sprint de 2 semanas bem agressiva, focando em **foundation + primeiro loop Meta funcional**:

### Semana 1 – Foundation + Meta Connector base

**P0 – Arquitetura e DB base**

1. **Definir e versionar schema Postgres canônico (tabelas core)**  
   - Tabelas mínimas: `clients`, `platform_connections`, `client_platform_workspaces`, `platform_entities`, `sync_state`, `sync_jobs`, `metrics_daily`, `daily_reports`, `action_requests`, `action_logs`, `reference_aliases`.  
   - **Owner:** `@aiox-master`  
   - **Deps:** nenhuma.  
   - **Saída:** migrations rodando em `CONTROL_PLANE_DB_URL` + doc mínimo.

2. **Definir contrato de conector (Meta + Google)**  
   - Interface clara: `validate_auth`, `discover_accounts`, `sync_entities`, `fetch_metrics`, `execute_action`.  
   - **Owner:** `@aiox-master`  
   - **Deps:** schema básico definido.  

3. **Contrato de runtime multi-superfície (Claude/Codex/OpenClaw)**  
   - Definir formato de “request/response” pro control plane + como surfaces chamam (função, skill, endpoint).  
   - **Owner:** `@aiox-master`  
   - **Deps:** nenhuma, mas usa schema/conector como referência.

**P0 – Modelo operacional (em paralelo)**

4. **Taxonomia de cliente e referências**  
   - Slugs, aliases, regras pra `reference_aliases` (tipo `itarget`, `cliente-X-meta`, etc.).  
   - **Owner:** `@dg-cmo`  
   - **Deps:** estrutura de `clients` + `reference_aliases` desenhada.  

5. **Primeiro rascunho da approval matrix de ações**  
   - Quais ações são “safe” (ex: listar, ver daily), quais exigem aprovação (pause/resume em contas sensíveis).  
   - **Owner:** `@dg-cmo` + `@paid-media-lead`  
   - **Deps:** nenhuma.

**P1 – Meta refactor start**

6. **Extrair `metaads` para seguir o novo contrato de conector (v1)**  
   - Criar `meta_connector` separado da parte que hoje fala direto com SQLite.  
   - No fim da semana: pelo menos `validate_auth` + `discover_accounts` funcionando.  
   - **Owner:** `@aiox-master`  
   - **Deps:** contrato de conector definido (task 2).

---

### Semana 2 – Meta sync → Postgres + loop de operações básico

**P0 – Meta → Postgres**

7. **Implementar Meta full sync para Postgres**  
   - Preencher `platform_connections`, `client_platform_workspaces`, `platform_entities`, `reference_aliases`.  
   - Rodando como job único (CLI/script ou função) com log em `sync_jobs`/`sync_state`.  
   - **Owner:** `@aiox-master`  
   - **Deps:** schema pronto (1), conector (6).

8. **Implementar Meta update-sync (portfólio incremental)**  
   - Detectar novos/retirados/renomeados; atualizar `sync_state`.  
   - **Owner:** `@aiox-master`  
   - **Deps:** full sync (7).

9. **Serviço de resolução de referência de cliente**  
   - Endpoint/função: input: string/autocomplete (“cliente X”), output: objeto `context` com client + workspaces + defaults Meta.  
   - **Owner:** `@aiox-master` + `@dg-cmo`  
   - **Deps:** schema, full sync, taxonomia de cliente (4).

**P0 – Loop operacional Meta fase 1**

10. **Definir gramática de comandos de chat para Meta**  
    - Mínimo:  
      - `lista clientes`  
      - `seleciona cliente <ref>`  
      - `resumo diario do cliente <ref>`  
      - `listar campanhas`  
      - `pausar campanha <nome/id> do cliente <ref>`  
    - **Owner:** `@dg-cmo` + `@paid-media-lead`  
    - **Deps:** referência de cliente (9).

11. **Implementar serviço de snapshot diário Meta → `metrics_daily` + `daily_reports`**  
    - Job POC: puxa ontem, salva os summaries.  
    - **Owner:** `@aiox-master` + `analytics-dashboard-lead` (se já ativo)  
    - **Deps:** conector Meta, schema.

12. **Primeiro executor de ação “safe-ish”: pause/resume campanha Meta**  
    - Com logs em `action_requests` + `action_logs` e checagem básica da approval matrix.  
    - **Owner:** `@aiox-master` + `@paid-media-lead`  
    - **Deps:** approval matrix (5), conector, referência de cliente (9).

**P1 – OpenClaw runtime**

13. **Wire mínimo com OpenClaw (cron + function entrypoints)**  
    - 1 cron POC: roda Meta daily snapshot.  
    - 1 function POC: dispara Meta full sync on-demand.  
    - **Owner:** `@marketing-ops-planner` + `@aiox-master`  
    - **Deps:** jobs de sync/report (7, 11).

Se isso cabe justo em 2 semanas? Sim, mas é sprint agressiva. O mais crítico é sair com **Meta funcionando end-to-end**: sync → referência → summary → pause/resume, nem que Google fique só mapeado e não implementado ainda.

---

## 4) Checklist de go-live da Fase 1

**Infra & DB**

- [ ] `CONTROL_PLANE_DB_URL` apontando pra Postgres estável (prod ou prod-like).
- [ ] Migrations aplicadas com sucesso em ambiente de produção/preview.
- [ ] Healthcheck de DB e encriptação (`ENCRYPTION_KEY`) configurados.

**Conectores & Credenciais**

- [ ] `META_ADS_ACCESS_TOKEN` e credenciais Meta validadas via `validate_auth`.
- [ ] (Opcional, se já entrar) Credenciais Google Ads também validadas.
- [ ] `platform_connections` populada com pelo menos 1 conexão de Meta válida.
- [ ] Logs de erro das validações de auth sendo persistidos e visíveis.

**Sync**

- [ ] Meta full sync roda até o fim sem erro crítico para o portfólio alvo.
- [ ] `client_platform_workspaces` preenchida com todos os clientes de teste/piloto.
- [ ] `platform_entities` contém
