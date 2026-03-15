# Agent Sync Playbook – OpenClaw ⇄ OpenAIOX

Este documento define como manter agentes em **OpenAIOX** (código/comandos) e em **OpenClaw** (texto/neural) sincronizados, sem precisar recriar tudo manualmente.

---

## 1. Princípio Geral

- Cada agente existe em **dois espelhos**:
  - **AIOX** → `.aiox-core/development/agents/<id>.md`
  - **OpenClaw** → `openclaw-agents/<id>.md`
- AIOX é focado em:
  - Comandos (`*develop`, `*help`, etc.)
  - Tasks, scripts, checklists, ferramentas determinísticas
  - Workflows estruturados
- OpenClaw é focado em:
  - Persona textual e comportamento neural
  - "Como falar com esse agente" em linguagem natural
  - Mapeamento de comandos para o jeito humano de pedir as coisas

Objetivo: **Criou no OpenClaw → nasce no AIOX**. **Criou no AIOX → nasce no OpenClaw.**

Para evitar loop infinito, usamos **metadados de origem e sync**.

---

## 2. Estrutura de Arquivos

### 2.1. Lado OpenAIOX (já existe)

- Pasta: `.aiox-core/development/agents/`
- Ex.:
  - `.aiox-core/development/agents/dev.md`
  - `.aiox-core/development/agents/architect.md`

Formato: Markdown com bloco `yaml` gigante contendo:

- `agent`, `persona_profile`, `persona`
- `commands`, `dependencies`, `activation-instructions`
- Outros blocos (workflow_rules, coderabbit_integration, etc.)

### 2.2. Lado OpenClaw (novo)

Criar pasta:

- `openclaw-agents/`
  - `openclaw-agents/dev.md`
  - `openclaw-agents/architect.md`

Formato sugerido para cada arquivo OpenClaw:

```markdown
---
agent_id: dev
source: openaiox         # openaiox | openclaw
linked_aiox_file: .aiox-core/development/agents/dev.md
last_sync_from_aiox: '2026-03-14T12:34:56Z'
last_sync_from_openclaw: null
---

# Dex – OpenClaw Profile

## Role
Descrição textual do papel do agente.

## When to Use
Quando usar esse agente (resumo de agent.whenToUse).

## Persona
- Nome: Dex
- Título: Full Stack Developer
- Arquétipo: Builder
- Estilo: pragmático, focado em implementação

## Commands (Textual View)

Como pedir coisas para esse agente usando linguagem natural, mapeando para comandos AIOX:

- **Implementar uma story**  
  Diga algo como: "@dev, implementa a story X" → mapeia para `*develop`.

- **Rodar testes**  
  Diga: "@dev, roda os testes" → mapeia para `*run-tests`.

## Dependencies (alto nível)

Resumo textual das tasks/scripts principais que esse agente usa (não precisa listar tudo, só o que importa pro BF entender).

## Notas de Integração

- Espelho de: `.aiox-core/development/agents/dev.md`.
- Não modifica o agente AIOX; só documenta.
```

---

## 3. Metadados para Evitar Loop Infinito

Para saber quem criou o agente e qual lado deve ser considerado "fonte" em cada sync, usamos metadados.

### 3.1. No OpenClaw (`openclaw-agents/<id>.md`)

No front matter:

```yaml
agent_id: dev
source: openaiox         # ou openclaw
linked_aiox_file: .aiox-core/development/agents/dev.md
last_sync_from_aiox: '2026-03-14T12:34:56Z'
last_sync_from_openclaw: null
```

### 3.2. No AIOX (`.aiox-core/development/agents/<id>.md`)

Adicionar um bloco simples no YAML:

```yaml
aiox_openclaw_sync:
  source: openaiox        # ou openclaw
  last_synced_at: '2026-03-14T12:34:56Z'
```

Regras:

- Se o agente nasceu no AIOX → `source: openaiox`.
- Se nasceu no OpenClaw → `source: openclaw`.
- O script de sync compara `last_synced_*` para decidir em qual direção atualizar.

---

## 4. Fluxo 1: "Criou AIOX → cria OpenClaw"

### Passos do script (Node/JS ou Python)

1. Ler pasta `.aiox-core/development/agents/`.
2. Para cada `*.md`:
   - Extrair o bloco `yaml` que vem dentro de ```yaml ... ```.
   - Parsear YAML e pegar campos principais:
     - `agent.id`, `agent.name`, `agent.title`, `agent.icon`
     - `whenToUse`
     - `persona_profile`, `persona`
     - `commands`
3. Checar se existe `openclaw-agents/<id>.md`:
   - Se **não existe**: criar novo usando `openclaw-agent-template.me` como base.
   - Se **existe**: atualizar se o lado AIOX for mais recente (com base nos timestamps).
4. Preencher front matter em `openclaw-agents/<id>.md` com:

```yaml
agent_id: <id>
source: openaiox
linked_aiox_file: .aiox-core/development/agents/<id>.md
last_sync_from_aiox: <timestamp>
```

5. Nas seções de conteúdo, gerar:
   - Título com nome/título do agente.
   - Seções "Role", "When to Use", "Persona", "Commands (Textual View)", "Dependencies", "Notas de Integração".

### Pseudo-código em Node (esqueleto)

```js
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

function extractYamlBlock(markdown) {
  const match = markdown.match(/```yaml([\s\S]*?)```/);
  if (!match) return null;
  return match[1];
}

function syncFromAioxToOpenclaw() {
  const aioxDir = '.aiox-core/development/agents';
  const ocDir = 'openclaw-agents';

  if (!fs.existsSync(ocDir)) fs.mkdirSync(ocDir);

  for (const file of fs.readdirSync(aioxDir)) {
    if (!file.endsWith('.md')) continue;
    const raw = fs.readFileSync(path.join(aioxDir, file), 'utf8');
    const yamlBlock = extractYamlBlock(raw);
    if (!yamlBlock) continue;

    const data = yaml.load(yamlBlock);
    const id = data.agent?.id;
    if (!id) continue;

    const docPath = path.join(ocDir, `${id}.md`);

    // TODO: ler doc existente, checar metadados de sync e decidir se atualiza

    const rendered = renderOpenclawDoc({ data, aioxFile: file });
    fs.writeFileSync(docPath, rendered, 'utf8');
  }
}
```

A função `renderOpenclawDoc` recebe os dados do YAML do AIOX e cospe o Markdown já no formato de `openclaw-agents/<id>.md`.

---

## 5. Fluxo 2: "Criou OpenClaw → cria AIOX"

### Passos do script

1. Ler pasta `openclaw-agents/`.
2. Para cada `*.md`:
   - Ler o front matter (`agent_id`, `source`).
   - Se `source: openclaw` **e** não existir `.aiox-core/development/agents/<id>.md`:
     - Criar arquivo novo no AIOX a partir de `openaiox-agent-template.me`.
     - Preencher `agent.name`, `agent.id`, `agent.title`, `icon` e campos básicos de persona a partir do conteúdo OpenClaw.
3. Adicionar em `.aiox-core/development/agents/<id>.md`:

```yaml
aiox_openclaw_sync:
  source: openclaw
  last_synced_at: <timestamp>
```

4. Não tentar preencher tasks/scripts/commands complexos automaticamente; criar um **skeleton** que depois será enriquecido manualmente no mundo AIOX.

---

## 6. Onde e Como Rodar

Opções:

- **Script manual**: `node scripts/sync-agents.js` sempre que você criar/editar agentes.
- **Hook de git**: um `pre-commit` que roda o script de sync.
- **Automação (n8n / cron)**: rodar de tempos em tempos (por exemplo, a cada hora) para manter tudo alinhado.

Sugestão inicial:

1. Começar com script manual para validar o fluxo.
2. Depois, quando estiver estável, acoplar em `pre-commit` ou em uma automação n8n.

---

## 7. Coexistência na Prática

Com esse playbook:

- Qualquer agente AIOX novo (ex.: `sales-qualification-lead`) vai automaticamente ganhar um espelho em `openclaw-agents/sales-qualification-lead.md`.
- Qualquer agente desenhado primeiro em OpenClaw (texto) pode gerar um skeleton AIOX para ser detalhado depois.
- OpenClaw passa a ter **documentação textual, clara, neural** de todos os agentes AIOX, permitindo que o main agent explique, encaminhe e roteie pedidos corretamente sem nunca modificar os agentes de código.

Isso implementa o padrão:

> **AIOX** → função, comandos, código, workflows determinísticos  
> **OpenClaw** → direção textual/neural, explicação, interface humana

E garante que quando você pedir para um ou para outro, eles coexistam como duas faces do mesmo agente, cada um no seu domínio.