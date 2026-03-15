# AIOX ⇄ OpenClaw Sync Command Playbook

Este documento define como acionar a sincronização entre **AIOX** e **OpenClaw** usando um único script central, exposto tanto:

- como **comando AIOX** (`*sync-openaiox`),
- quanto como **skill OpenClaw** (ex.: “sincroniza openclaw com aiox”).

---

## 1. Script Central de Sync

O ponto único de verdade da sincronização é um script Node localizado em `bf-os/`:

**Arquivo:** `bf-os/scripts/sync-aiox-openclaw.js`

Esqueleto sugerido:

```js
#!/usr/bin/env node
'use strict';

const path = require('path');

// TODO: implementar os passos de sync aqui:
// - sync de agents (AIOX ⇄ openclaw-agents/)
// - sync de skills (.claude/.agents ⇄ ~/.agents/skills ⇄ skills-registry/)

async function main() {
  console.log('🧩 Running AIOX ⇄ OpenClaw sync...');
  // ... implementar lógica de sync ...
  console.log('✅ Sync completed.');
}

main().catch((err) => {
  console.error('❌ Sync failed:', err);
  process.exit(1);
});
```

### 1.1. Script NPM

No `bf-os/package.json`, adicionar:

```json
{
  "scripts": {
    "sync:aiox-openclaw": "node scripts/sync-aiox-openclaw.js"
  }
}
```

Assim, a sync sempre é disparada via:

```bash
cd bf-os
npm run sync:aiox-openclaw
```

---

## 2. Lado AIOX – Comando `*sync-openaiox`

### 2.1. Task AIOX

Criar um task em `.aiox-core/development/tasks/`:

**`sync-openaiox.md`**

```markdown
# sync-openaiox

purpose: Sincronizar agentes e skills entre AIOX e OpenClaw.

steps:
  - "Executar o script de sync central: `npm run sync:aiox-openclaw` na raiz do bf-os."
  - "Aguardar conclusão e relatar status (sucesso ou erro) ao usuário."
  - "Se ocorrer erro, mostrar mensagem e sugerir verificar logs do script."

execution:
  kind: shell
  command: "npm run sync:aiox-openclaw"
  working_directory: "<PROJECT_ROOT>"
  timeout_ms: 600000
```

### 2.2. Comando no agente (ex.: `skill-manager`)

No YAML do agente responsável por infra/skills (por exemplo `skill-manager`), em `.aiox-core/development/agents/skill-manager.md`:

Adicionar em `commands`:

```yaml
commands:
  - name: sync-openaiox
    visibility: [full, quick, key]
    description: 'Sincronizar agentes e skills entre AIOX e OpenClaw'
```

Adicionar em `dependencies.tasks`:

```yaml
dependencies:
  tasks:
    - sync-openaiox.md
    # ... demais tasks ...
```

### 2.3. Uso no editor (Claude/Cursor/etc.)

Dentro do editor integrado ao AIOX, o fluxo de uso fica:

1. Ativar o agente correto (ex.: `@skill-manager`).
2. Executar o comando:

   ```
   @skill-manager *sync-openaiox
   ```

3. O core AIOX:
   - resolve o comando `sync-openaiox` via `commands` + `dependencies.tasks`,
   - executa o task `sync-openaiox.md`, que por sua vez roda `npm run sync:aiox-openclaw`,
   - retorna o status (sucesso/erro) conforme descrito nos steps do task.

---

## 3. Lado OpenClaw – Skill "aiox-sync"

### 3.1. Skill OpenClaw

Criar uma skill custom em OpenClaw, por exemplo em `~/.agents/skills/aiox-sync/SKILL.md`:

```markdown
# AIOX Sync Skill

## When to use
- Quando BF pedir para sincronizar agentes/skills entre AIOX e OpenClaw.
- Frases comuns:
  - "sincroniza openclaw com aiox"
  - "roda sync-openaiox"
  - "atualiza os agentes e skills entre aiox e openclaw"

## Behavior
- Executar o script `npm run sync:aiox-openclaw` na raiz do `bf-os`.
- Reportar sucesso ou erro de forma concisa.

## Tools
- `exec` (OpenClaw) para rodar o comando shell.

## Implementation notes (para o agente OpenClaw)

1. Diretório do bf-os: `/root/.openclaw/workspace/bf-os`.
2. Rodar:
   - comando: `npm run sync:aiox-openclaw`
   - workdir: `/root/.openclaw/workspace/bf-os`
   - timeout: ~600 segundos (10min), ajustável.
3. Se o comando retornar exit code 0:
   - Responder algo como: "Sync entre AIOX e OpenClaw concluído com sucesso.".
4. Se falhar:
   - Mostrar erro resumido e sugerir verificar logs do script.
```

### 3.2. Uso via conversa (OpenClaw)

No WhatsApp/Discord/etc., o padrão de uso fica:

- "sincroniza openclaw com aiox"
- "roda sync-openaiox"

O agente principal OpenClaw:

1. Reconhece que é um pedido de sync AIOX ⇄ OpenClaw.
2. Seleciona a skill `aiox-sync`.
3. Usa o tool `exec` para executar `npm run sync:aiox-openclaw` em `bf-os/`.
4. Retorna o status final para BF.

---

## 4. Visão resumida

- **Script central:** `bf-os/scripts/sync-aiox-openclaw.js` (ponto único de lógica de sync).
- **AIOX:**
  - Task `sync-openaiox.md` chama `npm run sync:aiox-openclaw`.
  - Comando `*sync-openaiox` em um agente (ex.: `skill-manager`) expõe isso no editor.
- **OpenClaw:**
  - Skill `aiox-sync` dispara o mesmo `npm run sync:aiox-openclaw` via `exec`.

Resultado: você pode acionar a mesma pipeline de sync:

- Dentro do AIOX: `@skill-manager *sync-openaiox`
- No OpenClaw: "sincroniza openclaw com aiox" ou "roda sync-openaiox".

Sem duplicar lógica: tudo converge para o script `sync-aiox-openclaw.js`.