# Router Implementation – Draft

This document captures the current thinking about a model router for BF’s OpenClaw / BF-OS setup, based on the `model-router-premium` skill and the Smart Model Switching guidelines.

## 1. Goals

- Have a **single routing layer** that decides *which model to call* for each task.
- Mix **multiple providers** (OpenAI, Anthropic/Claude, Kimi Code, local models, internal services).
- Optimize for **cost vs. power**, escalating only when needed.
- Keep rules **transparent, auditable and deterministic**.

## 2. Core Building Blocks

### 2.1 `model-router-premium` Skill

This skill provides a small Python CLI/library that:

- Reads a **models configuration file** (JSON list of models).
- Computes a **task complexity score** based on:
  - length of the task description
  - presence of “complex” keywords (design, analysis, debug, code, legal, etc.)
- Picks a model using a **cost + power + complexity heuristic**, with optional hints.

**Key script:** `scripts/router.py`

**Models JSON schema (each entry):

```jsonc
{
  "name": "gpt-5-mini",          // model id/name in the provider
  "provider": "openai",          // logical provider name
  "cost_score": 1,                // lower = cheaper
  "power_score": 10,              // higher = more powerful
  "capabilities": ["chat","general"] // tags: chat, code, analysis, summarize, etc.
}
```

### 2.2 Heuristics in `router.py`

The router uses:

- `score_task(task: str) -> int`
  - Length-based score:
    - >200 chars → +3
    - >80 chars → +2
    - >40 chars → +1
  - Keyword-based score (each keyword adds +2):
    - `design`, `analysis`, `explain`, `compare`, `translate`, `optimize`,
      `refactor`, `bug`, `debug`, `legal`, `medical`, `code`, `implement`,
      `security`, `accuracy`.

- `pick_model(models, task, min_capability=None, prefer=None)`
  - Sorts models by `(cost_score ASC, power_score DESC)`.
  - If `min_capability` is provided:
    - filters models to only those that declare that capability.
  - If **task is low complexity** (`task_score <= 1`):
    - picks the **cheapest** model that supports `"chat"` or `"general"`.
  - If **task is high complexity** (`task_score >= 3`):
    - if `prefer` is set, looks for models whose `name` or `provider` matches any preference.
    - else, picks the model with highest `power_score` among the cheaper ones.
  - Otherwise (middle cases):
    - picks the cheapest overall.

The function returns:

```python
{
  "model": { ...model_entry... },
  "reason": "text explaining why this model was chosen"
}
```

### 2.3 Smart Model Switching (Claude-only guidelines)

The **Smart Model Switching** skill (millibus/smart-model-switching) defines a human policy for **Claude models**:

- 💚 **Haiku** – default for simple tasks
  - Greetings, status checks, quick lookups
  - Factual Q&A, reminders, simple file ops
  - Heartbeats, short 1–2 sentence answers
  - **Nunca** usar para: código > ~10 linhas, textos longos, análises multi-step.

- 💛 **Sonnet** – workhorse
  - Geração de código, code review, debugging padrão
  - Análise, planejamento, comparações, síntese de pesquisa
  - Escrita longa (relatórios, propostas, artigos)
  - Saída estruturada (tabelas, outlines, docs formatados)

- ❤️ **Opus** – só para reasoning pesado
  - Arquitetura de sistemas, refactors grandes
  - Debugging complexo, segurança, performance strategy
  - Decisões estratégicas, pesquisa profunda

Regra de ouro:

> Se um humano precisaria de >30s de foco para pensar, sobe de Haiku → Sonnet. Se envolve arquitetura / tradeoffs complexos / reasoning profundo, sobe a Sonnet → Opus.

Essas diretrizes podem ser usadas para:

- definir `cost_score` / `power_score` dos modelos Claude;
- decidir quando passar `min_capability`/`prefer` para o router.

## 3. Providers e Modelos (conceito)

A ideia é tratar modelos de vários providers como itens no mesmo `models.json`:

- **OpenAI** – ex: `gpt-4.1-mini`, `gpt-4.1`, `gpt-5.1`.
- **Anthropic / Claude** – ex: `claude-3.5-haiku`, `claude-3.5-sonnet`, `claude-3-opus`.
- **Kimi Code** – ex: `kimi-for-coding`.
- **Local / Ollama / internos** – ex: `llama3-8b`, `code-specialist`.

Cada entrada indica **quem** vai ser chamado (`provider`) e **como** o router deve enxergar o tradeoff custo x potência (`cost_score`, `power_score`).

Exemplos de entradas de modelo (ilustrativos):

```jsonc
[
  {
    "name": "gpt-4.1-mini",
    "provider": "openai",
    "cost_score": 1,
    "power_score": 40,
    "capabilities": ["chat","general","summarize"]
  },
  {
    "name": "gpt-5.1",
    "provider": "openai",
    "cost_score": 6,
    "power_score": 90,
    "capabilities": ["chat","analysis","code","reasoning"]
  },
  {
    "name": "claude-3.5-haiku",
    "provider": "anthropic",
    "cost_score": 1,
    "power_score": 35,
    "capabilities": ["chat","general","summarize"]
  },
  {
    "name": "claude-3.5-sonnet",
    "provider": "anthropic",
    "cost_score": 12,
    "power_score": 80,
    "capabilities": ["chat","analysis","code","summarize"]
  },
  {
    "name": "claude-3-opus",
    "provider": "anthropic",
    "cost_score": 60,
    "power_score": 100,
    "capabilities": ["chat","analysis","code","reasoning"]
  },
  {
    "name": "kimi-for-coding",
    "provider": "kimi",
    "cost_score": 2,
    "power_score": 70,
    "capabilities": ["code","analysis","refactor"]
  },
  {
    "name": "llama3-8b",
    "provider": "local-ollama",
    "cost_score": 0.1,
    "power_score": 30,
    "capabilities": ["chat","general"]
  }
]
```

> Obs.: valores de `cost_score` e `power_score` são relativos/heurísticos e podem ser ajustados com experiência de uso real.

## 4. Integração com Providers

O router **não chama API nenhuma**. Ele só devolve:

```jsonc
{
  "model": { "name": "kimi-for-coding", "provider": "kimi", ... },
  "reason": "high complexity (score=4) → best-power model"
}
```

Toda chamada real de LLM deve passar por um código de integração que sabe mapear `provider` → client específico.

Exemplo conceitual (Node/TypeScript):

```ts
async function callModel(model, messages) {
  const { name, provider } = model;

  switch (provider) {
    case 'openai': {
      const apiKey = process.env.OPENAI_API_KEY;
      // chamar OpenAI Chat Completions com `name`
      break;
    }
    case 'anthropic': {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      // chamar Anthropic com `name`
      break;
    }
    case 'kimi': {
      const apiKey = process.env.KIMI_CODE_API_KEY;
      const baseUrl = 'https://api.kimi.com/coding/v1';
      // chamada OpenAI-compatible:
      // POST baseUrl + '/chat/completions' com model: 'kimi-for-coding'
      break;
    }
    case 'local-ollama': {
      // chamar servidor local (ex.: http://localhost:11434) com `name`
      break;
    }
    case 'internal': {
      // serviços internos, p.ex. 'code-specialist'
      break;
    }
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
```

As **chaves de API** ficam sempre em variáveis de ambiente (ou configs locais), nunca hard-coded ou em chat.

## 5. Fluxo de Uso (conceito)

1. A aplicação (OpenClaw / BF-OS / gateway) recebe uma tarefa:
   - ex.: `"Refactor this service to use repository pattern"`.

2. Ela chama o `router.py` ou importa `pick_model` diretamente:

   ```bash
   python3 scripts/router.py \
     --models models.json \
     --task "Refactor this service to use repository pattern" \
     --min-capability code
   ```

   ou, em Python:

   ```python
   from scripts.router import pick_model, load_models

   models = load_models('models.json')
   result = pick_model(models, task, min_capability='code')
   chosen_model = result["model"]
   reason = result["reason"]
   ```

3. O serviço registra/loga a escolha (para auditoria) e chama o provider adequado com o modelo retornado.

4. Opcionalmente, o “reason” pode ser anexado ao log interno para entender os custos/decisões do sistema.

## 6. Conexão com Smart Model Switching

A política de Smart Model Switching pode ser usada em duas camadas:

1. **Configuração de `models.json` para modelos Claude**:
   - Haiku com `cost_score` baixo, `power_score` médio.
   - Sonnet com `cost_score` claramente maior, `power_score` alto.
   - Opus com `cost_score` muito alto, `power_score` máximo.

2. **Hints na chamada do router**:
   - Para tarefas que claramente se encaixam em Haiku/Sonnet/Opus, o código pode:
     - passar `min_capability` ou `prefer` para guiar a escolha;
     - ou até pular o router e escolher diretamente o modelo Claude específico quando fizer sentido.

Isso permite uma combinação de:

- heurística automática (`model-router-premium`), e
- regras humanas específicas para Claude (Smart Model Switching),

sem travar o design em um único provedor.

## 7. Próximos Passos (futuro)

- [ ] Criar um `models.json` real no projeto com os modelos que BF realmente vai usar.
- [ ] Adicionar um pequeno wrapper (Node/TS ou Python) que:
  - chama `pick_model`;
  - mapeia `provider` → chamada real;
  - expõe uma função única `routeAndCallLLM(task, messages, hints)`.
- [ ] Integrar esse wrapper no ponto central de chamadas de LLM na infra (gateway ou BF-OS core).
- [ ] Afinar `cost_score` e `power_score` com base em uso real e métricas de custo/latência.
- [ ] (Opcional) Registrar métricas de uso por modelo para ajustar pesos e prioridades.

> Este documento é um rascunho para uma implementação futura. A decisão é adiar a implementação prática por enquanto, mas a estrutura conceitual está definida aqui para quando quisermos ligar o modo “router sério” na infra.

---

## 8. Model Pricing Growth – Free or Very Cheap, High-Power Models (via OpenRouter)

Alguns modelos em OpenRouter são especialmente interessantes para o router por combinarem **custo zero ou muito baixo** com **capacidade alta**. Eles podem ser usados como opções de "crescimento de poder" sem necessariamente aumentar o custo.

### 8.1 Healer Alpha — `openrouter/healer-alpha`

- **Tipo:** Frontier omni-modal model (visão, áudio, reasoning, action)
- **Contexto:** 262,144 tokens
- **Preço:**
  - $0/M input tokens
  - $0/M output tokens
- **Categorias fortes:**
  - Academia (#43)
  - Legal (#27)
  - Programming (#43)
  - Science (#49)
- **Descrição:**
  - Modelo omni-modal com visão, audição, reasoning e capacidades de ação.
  - Voltado para cenários agentic: percepção multimodal, raciocínio entre modalidades e execução de tarefas multi-step com precisão.

Uso potencial no router:

- Pode ser tratado como um modelo "powerful but free" para:
  - programação geral, pesquisa técnica, tarefas acadêmicas;
  - cenários onde multimodalidade e ações futuras sejam relevantes.
- No `models.json`, poderia receber:

```jsonc
{
  "name": "openrouter/healer-alpha",
  "provider": "openrouter",
  "cost_score": 0,              // efetivamente gratuito
  "power_score": 80,            // alto, mas ajustável após uso real
  "capabilities": ["chat","analysis","code","multimodal"]
}
```

### 8.2 NVIDIA Nemotron 3 Super — `nvidia/nemotron-3-super-120b-a12b:free`

- **Tipo:** 120B-parameter hybrid MoE (Mixture-of-Experts) model
- **Contexto:** até 1M tokens (conforme descrição), adequado para:
  - long-term agent coherence
  - cross-document reasoning
  - multi-step planning
- **Preço:**
  - $0/M input tokens
  - $0/M output tokens
- **Categoria forte:**
  - Programming (#32)
- **Descrição:**
  - Modelo híbrido Mamba-Transformer com MoE e multi-token prediction (MTP).
  - Gera >50% mais tokens por segundo que modelos open líderes.
  - Treinado com RL multi-ambiente (10+ envs), bom em AIME 2025, TerminalBench, SWE-Bench Verified.
  - Pesos, datasets e recipes abertos sob NVIDIA Open License.

Uso potencial no router:

- Excelente candidato para:
  - código pesado, refatorações, planejamento multi-etapas;
  - tarefas longas que se beneficiam de contexto extenso e throughput alto.
- No `models.json`:

```jsonc
{
  "name": "nvidia/nemotron-3-super-120b-a12b:free",
  "provider": "openrouter",
  "cost_score": 0,               // gratuito
  "power_score": 85,             // muito forte, ajustar conforme experiência
  "capabilities": ["chat","code","analysis","planning"]
}
```

### 8.3 xAI Grok 4.1 Fast — `x-ai/grok-4.1-fast`

- **Tipo:** Agentic tool-calling model focado em aplicações reais
- **Contexto:** 2,000,000 tokens (2M)
- **Preço (via OpenRouter):**
  - A partir de $0.20/M input tokens
  - A partir de $0.50/M output tokens
  - $5/K web search (quando usar search integrado)
- **Categorias fortes:**
  - Academia (#7)
  - Finance (#7)
  - Health (#4)
  - Legal (#1)
  - Marketing (#6)
  - + outras categorias
- **Descrição:**
  - Modelo voltado para uso agentic com tool-calling robusto.
  - Ideal para suporte ao cliente, pesquisa profunda e cenários de automação.
  - Permite ligar/desligar reasoning via parâmetro de API.

Uso potencial no router:

- Bom para tarefas:
  - que exigem contexto gigante (2M)
  - que se beneficiam de tool-calling e automação
  - com necessidade de reasoning ajustável (economia ligando/desligando reasoning conforme o caso)
- No `models.json`:

```jsonc
{
  "name": "x-ai/grok-4.1-fast",
  "provider": "openrouter",
  "cost_score": 3,               // baixo/moderado vs modelos premium pagos
  "power_score": 90,             // muito poderoso, especialmente em tool-calling
  "capabilities": ["chat","analysis","tools","long-context"]
}
```

## 9. Ideia Geral de "Growth Tier" no Router

Esses modelos (Healer Alpha, Nemotron 3 Super, Grok 4.1 Fast) podem formar um **"growth tier"** dentro do router:

- **Healer Alpha** e **Nemotron 3 Super** como opções de **alto poder, custo 0** → excelentes para experimentação, tarefas pesadas sem impacto direto de custo.
- **Grok 4.1 Fast** como modelo pago, mas com:
  - contexto gigante,
  - tool-calling forte,
  - bom para cenários de automação/agents.

Na prática, o router pode evoluir no futuro para:

- preferir modelos gratuitos de alta potência como primeira opção para tarefas pesadas quando a latência/infra permitir;
- reservar modelos pagos de alto nível (Claude Opus, GPT-5.1 etc.) para casos onde a qualidade premium específica desses providers realmente faça diferença;
- usar metadata como `provider: "openrouter"` + `cost_score: 0` para marcar explicitamente "modelos de crescimento grátis".

Isso abre espaço para uma **estratégia de crescimento de poder sem crescimento proporcional de custo**, especialmente útil para workloads pesados de código, pesquisa e automação.
