# Agency Skill Overview (🏢)

## 1. Purpose & Role

The `Agency` skill is an operational brain for running a **service agency** (marketing, dev, design, consulting, content, automation, etc.).

It is **not** just a template pack: it defines a file-based operating system under `~/agency/` and a set of behaviors so the agent can:

- Intake and qualify clients
- Price and scope projects using a rate card
- Track projects and deadlines
- Structure and review deliverables
- Coordinate team roles and workloads
- Learn from feedback and corrections

The human (BF) stays focused on **strategy and relationships**, while the agent handles structure, consistency, and operations.

---

## 2. Workspace Structure (Filesystem OS)

The skill assumes all agency data lives under `~/agency/`:

```text
~/agency/
├── clients/           # One file per client
│   ├── index.md       # Client list with status
│   └── [name].md      # Client profile, history, preferences
├── projects/          # Active project tracking
├── templates/         # Reusable proposals, briefs, reports
├── knowledge/         # SOPs, learnings, case studies
└── config.md          # Rates, margins, team structure
```

### 2.1. `clients/`

- `clients/index.md` → visão geral de todos os clientes:
  - nome
  - status (lead, ativo, dormindo, encerrado)
  - tipo de projeto / plano
  - data do último contato relevante
- `clients/[name].md` → "dossiê" do cliente:
  - contexto do negócio
  - histórico de projetos
  - preferências (tom de comunicação, formatos, horários, canais)
  - pessoas-chave (decisor, financeiro, operacional)
  - riscos / red flags

### 2.2. `projects/`

- Um board de projetos ativos, com colunas/estados típicos:
  - intake / discovery
  - scoping / proposta
  - em execução
  - em revisão
  - entregue / aguardando feedback
- Cada projeto pode ter seu próprio arquivo (ex.: `projects/[cliente]-[projeto].md`) com:
  - escopo fechado
  - milestones e deadlines
  - responsáveis
  - relação com o orçamento estimado vs. horas reais

### 2.3. `templates/`

- Biblioteca de blocos reaproveitáveis:
  - modelos de proposta
  - briefing templates
  - checklists de entrega
  - formatos padrão de relatórios
- A skill usa isso para gerar materiais mais rápido e com consistência.

### 2.4. `knowledge/`

- **SOPs** (Standard Operating Procedures):
  - como rodar um onboard
  - como executar um tipo de projeto
  - checklists de qualidade
- **Case studies e learnings:**
  - o que funcionou bem em clientes específicos
  - erros cometidos e como evitar no futuro

### 2.5. `config.md`

Arquivo crítico de configuração, com pelo menos:

- **Rates:**
  - hora/júnior
  - hora/sênior
  - pacotes (ex.: gestão mensal, projeto pontual, sprint de automação)
- **Margens:**
  - margem mínima aceitável
  - meta de margem ideal
- **Estrutura de time:**
  - papéis (estrategista, PM, copy, dev, designer, automations engineer)
  - disponibilidade macro (capacidade de horas)

A inteligência de pricing e de alocação de time depende fortemente de `config.md`.

---

## 3. Internal Playbooks (Skill Docs)

A skill referencia vários arquivos de playbook/guia (podem viver no próprio skill ou ser replicados em `~/agency`):

- `onboarding.md` → fluxo de intake do cliente
- `pricing.md` → formato de `config.md` + regras de precificação
- `projects.md` → como manter o board de projetos
- `communication.md` → melhores práticas de comunicação com clientes
- `deliverables.md` → pipeline de criação e revisão de entregáveis
- `team.md` → como coordenar o time
- `by-type.md` → nuances por tipo de agência (marketing, dev, etc.)
- `feedback.md` → sistema de aprendizado/retroalimentação

O agente lê esses arquivos para calibrar o comportamento operacional.

---

## 4. Core Operations & Behaviors

### 4.1. Client Intake (Onboarding)

Entrada típica: um brief chega por áudio, email, doc ou mensagem solta.

O que a skill faz conceitualmente:

1. Extrai **escopo, budget, timeline e objetivos** a partir do input cru.
2. Normaliza isso em um **brief estruturado**, com seções claras.
3. Identifica **red flags**:
   - escopo gigante com budget irrisório
   - deadlines inviáveis
   - falta de decisor claro
4. Cria/atualiza a estrutura de arquivos:
   - cria `clients/[name].md` se ainda não existir
   - atualiza `clients/index.md` com status, tipo e próximos passos.

### 4.2. Pricing & Proposals

Dado um escopo de projeto, a skill utiliza `config.md` para:

1. Mapear o escopo em **tarefas/entregáveis** e estimar esforço (horas / sprints).
2. Aplicar **rate card** + margens para calcular:
   - custo interno estimado
   - preço sugerido ao cliente
3. Aplicar **multiplicadores de complexidade** (tipo de cliente, urgência, risco).
4. Gerar uma **proposta estruturada** (markdown que pode ser convertido pra PDF):
   - visão geral
   - entregáveis
   - cronograma
   - investimento
   - condições.
5. Comparar com projetos similares no histórico para sugerir ajustes.

A inteligência aqui é principalmente **regras + memória de projetos anteriores**, não um modelo financeiro mágico.

### 4.3. Project Tracking

A skill mantém um quadro unificado de projetos em `projects/`:

- Atualiza status quando:
  - uma proposta é aceita
  - um milestone é entregue
  - um projeto atrasa ou fica sem atualização.
- Gera **alertas conceituais**:
  - projetos que estão perto do deadline
  - projetos sem atividade há X dias
  - projetos onde horas registradas > estimativa.
- Consegue produzir um **status semanal por cliente**:
  - o que foi feito
  - o que está em andamento
  - riscos
  - próximos passos.

### 4.4. Deliverables Workflow

Dado um input (notas, gravação transcrita, rascunho), a skill:

1. Converte em um **deliverable estruturado** (doc, copy, plano, script etc.).
2. Faz um **check contra o brief**:
   - cobriu todos os pontos?
   - respeita objetivos, tom e restrições?
3. Se necessário, adapta para múltiplos formatos:
   - apresentação + script de vídeo + doc de apoio, por exemplo.
4. Marca o entregável no projeto como:
   - em rascunho
   - em revisão interna
   - pronto para cliente (aguardando tua aprovação).

### 4.5. Team Coordination

A partir de `config.md` + `team.md`, a skill consegue:

- Sugerir **alocação de pessoas** por projeto (quem deveria pegar o quê).
- Evitar sobrecarga:
  - enxergando quem já está em muitos projetos ou deadlines próximos.
- Ajudar em **handoff**:
  - resumindo rapidamente contexto e estado do projeto pra quem vai assumir.

### 4.6. Learning System (Feedback Loop)

Usando `feedback.md` + `knowledge/`:

- Toda vez que você corrige algo (escopo, proposta, entregável), isso deve virar um **learning explícito**:
  - o que foi corrigido
  - por que
  - qual regra/boilerplate devemos ajustar.
- O agente passa a usar esses learnings para:
  - melhorar templates em `templates/`
  - atualizar SOPs em `knowledge/`
  - ajustar regras em `pricing.md` / `communication.md`.

Isso é o que dá a sensação de "agency que aprende".

---

## 5. Guardrails & Critical Rules

O SKILL.md define princípios fortes:

- **Nunca enviar nada para cliente sem aprovação humana.**
  - Propostas, emails, mensagens – o agente só prepara e sugere.
- **Monitorar lucro / prejuízo por projeto.**
  - Comparar tempo/custo real vs. estimativa; avisar se o projeto está virando âncora.
- **Aprender com correções.**
  - Toda correção do BF deve alimentar templates e knowledge base.
- **Manter contexto de cliente.**
  - Não tratar cada projeto como silo; lembrar histórico e preferências na hora de propor/entregar.

---

## 6. Requisitos e Integrações

- Armazenamento baseado em arquivos (markdown) em `~/agency/`.
- Ferramentas básicas:
  - filesystem (ler/gravar arquivos)
  - eventualmente web_search para pesquisa de mercado ou benchmark, se acoplado.
- Não exige, por padrão, APIs externas específicas; é mais um **sistema operacional de texto** para tua agência.

---

## 7. Como o Falcon deve usar essa skill

- Quando BF falar coisas como:
  - "Cria a estrutura da agência pra mim"
  - "Onboard desse cliente novo aqui"
  - "Preciso de uma proposta pra esse escopo"
  - "Me dá o status de todos os projetos ativos"
  - "Quais clientes estão parados há mais de X dias?"

  o Falcon deve:

  1. Usar a estrutura `~/agency/` (criar se não existir).
  2. Ler/atualizar `config.md`, `clients/`, `projects/`, `templates/`, `knowledge/` conforme o pedido.
  3. Obedecer sempre aos guardrails (nada vai pro cliente sem teu ok).

- Em combinação com outras skills (ex.: deep research, competitor analyzer, WhatsApp helpers), a `Agency` vira o núcleo operacional, e as outras skills viram "extensões" (pesquisa, comunicação, etc.) suportando os fluxos da agência.
