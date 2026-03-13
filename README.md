<div align="center">

<br/>

```
 ██████╗ ██████╗ ███████╗███╗   ██╗ █████╗ ██╗ ██████╗ ██╗  ██╗
██╔═══██╗██╔══██╗██╔════╝████╗  ██║██╔══██╗██║██╔═══██╗╚██╗██╔╝
██║   ██║██████╔╝█████╗  ██╔██╗ ██║███████║██║██║   ██║ ╚███╔╝ 
██║   ██║██╔═══╝ ██╔══╝  ██║╚██╗██║██╔══██║██║██║   ██║ ██╔██╗ 
╚██████╔╝██║     ███████╗██║ ╚████║██║  ██║██║╚██████╔╝██╔╝ ██╗
 ╚═════╝ ╚═╝     ╚══════╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝ ╚═════╝ ╚═╝  ╚═╝
```

### **Agent-Driven Development · Orchestration · Automation · Autonomy**

<br/>

![Status](https://img.shields.io/badge/status-pré--lançamento-orange?style=for-the-badge&logo=rocket)
![Build](https://img.shields.io/badge/build-passing-brightgreen?style=for-the-badge&logo=github-actions)
![License](https://img.shields.io/badge/license-proprietary-red?style=for-the-badge)
![Agents](https://img.shields.io/badge/agents-Claude%20·%20Codex%20·%20OpenClaw-blueviolet?style=for-the-badge&logo=anthropic)

<br/>

> *"OpenAiox é o único ambiente onde o dev coda com os melhores agentes cloud durante o dia — e o trabalho continua avançando sem ele à noite."*

<br/>

</div>

---

## 🌌 O que é o OpenAiox

**OpenAiox** é o ambiente onde:

- você trabalha com **Claude Code, Codex e outros agentes cloud** dentro do seu fluxo normal de dev,
- e, quando você fecha o notebook, um **agente autônomo com memória real do projeto** continua o trabalho.

A chave aqui não é integração — é **refundação**.

> **OpenClaw não é um plugin pendurado no framework.**  
> O OpenClaw foi reestruturado para viver **dentro do melhor framework de Agent‑Driven Development**, onde o contexto do projeto, as decisões e o histórico fluem entre os agentes cloud (de dia) e o agente autônomo (à noite).

```
"Um produto novo que reescreveu a estrutura do OpenClaw pra viver dentro
 do melhor framework de Agent Driven Development completamente novo.
 Welcome to OpenAiox."
```

---

## 😵 O Problema que Ninguém Resolve de Verdade

Você descobre um agente incrível. Claude Code, Codex — poderoso demais. Você usa, você produz, o resultado é real.

**Mas tem um problema que ninguém fala em voz alta:**

| Dor | Realidade |
|-----|-----------|
| 💸 **Agentes cloud parados** | Claude Code, Codex ficam ociosos **16h por dia** enquanto você dorme |
| 🔄 **Zero persistência** | Cada sessão parece um "novo mundo" — contexto some, decisões não viram sistema |
| 🏝️ **Estúdio fora da IDE** | Um lugar pra codar, outro pra orquestrar, outro pra monitorar |
| 🤖 **Agente autônomo sem memória** | Chega no projeto como um funcionário novo que jogou fora o manual |

---

## 💎 Os 3 Diferenciais Reais

### ① Seu VSCode Já É o Estúdio

> **O OpenAiox mora onde você já mora.**

Você não precisa aprender uma nova interface, migrar pra outra plataforma ou trocar de contexto.

- Você segue codando no **VSCode**
- Agentes cloud (**Claude Code, Codex, etc.**) rodando ali com você
- A orquestração acontece **dentro do ambiente onde o código existe**

> Isso parece detalhe. **Não é.**

---

### ② OpenClaw Não É Plugin — É Coração

> *"O Bruno não acoplou o OpenClaw no framework. Ele reconstruiu.  
> Existe uma diferença enorme entre integrar e refundar."*

O resultado é um agente com:

- ✅ **Memória real do projeto**
- ✅ **Registro de ferramentas em tempo real**
- ✅ **Loop que não fecha quando você fecha o notebook**

Enquanto outros têm "agentes autônomos", você tem:

```
"Um agente que conhece o que foi feito,
 lembra o que foi decidido
 e continua sem precisar de você."
```

---

### ③ ADD como Metodologia, Não Feature

**Agent‑Driven Development (ADD)** não é um toggle, é uma **filosofia de workflow** — como TDD, só que para a era AI‑native.

> *"O OpenAiox não é uma ferramenta que suporta seu processo de dev, ele é o processo de dev."*

Isso ainda não pertence a ninguém.  
É território livre. E o **OpenAiox está marcando essa bandeira.**

---

## 🔁 O Mecanismo Único — Persistent Agent Loop

> O mecanismo nomeado é o que cria o momento de epifania.  
> É quando o cliente para e pensa: *"Agora eu entendi por que isso é diferente."*

```
┌─────────────────────────────────────────────────────────┐
│                 PERSISTENT AGENT LOOP                    │
│                                                          │
│  ① Você orquestra de dia com os melhores agentes cloud  │
│            ↓                                             │
│  ② Entrega o contexto pro OpenClaw (refundado)          │
│            ↓                                             │
│  ③ O loop NÃO fecha                                      │
│            ↓                                             │
│  ④ O projeto avança enquanto você dorme 🌙              │
└─────────────────────────────────────────────────────────┘
```

Quando essa imagem fica clara na cabeça do dev, a venda já aconteceu.

---

## 🧩 Arquitetura em Alto Nível

```mermaid
flowchart LR
    Dev((👨‍💻 Dev))
    VSCode["VSCode + OpenAiox\n(Agent-Driven Dev)"]
    CloudAgents["☁️ Cloud Agents\n(Claude Code, Codex, etc.)"]
    Stories["📋 Stories & Manifests\nOpenAiox Core"]
    OpenClaw["🐾 OpenClaw Runtime\nPersistent Agent Loop"]
    Apps["📦 Multi-Apps\nSingle Execution Route"]
    Channels["📡 WhatsApp / Web / CLI / Outros"]

    Dev --> VSCode
    VSCode --> CloudAgents
    VSCode --> Stories
    Stories --> OpenClaw
    OpenClaw --> Apps
    OpenClaw --> Channels
```

### Componentes que importam pro dev

#### 📋 OpenAiox Core — Stories & Manifests
- **Stories** definem o trabalho que precisa ser feito
- **Manifests** definem quem faz o quê (agentes, squads, limites)
- Tudo **versionado junto com o código**

#### ☁️ Cloud Agents — Studio de Dia
Claude Code, Codex, e outros atuam como:
- Pair programming inteligente
- Revisores de PR
- Geradores de boilerplate com contexto de projeto

#### 🐾 OpenClaw — Runtime Autônomo
Executa o **Persistent Agent Loop**:
- Pega stories abertas
- Lê contexto de codebase + decisões
- Executa tasks enquanto você está offline
- Gera logs, diffs, artefatos e mensagens em canais (ex: WhatsApp)

---

## 👥 Times, Squads e Agentes

No OpenAiox você não tem "um agente genérico". Você tem **times (squads) de agentes**, cada um com papel claro.

### Squads Típicos

| Squad | Responsabilidade |
|-------|-----------------|
| 🛠️ **Squad Dev** | Implementação, refatoração, manutenção de apps |
| 📦 **Squad Product** | Histórias, escopo, critérios de aceite |
| 📢 **Squad Growth/Copy** | Funnels, landing pages, campanhas |
| ⚙️ **Squad Ops** | Rotinas, monitoração, integrações, automações |

### Agentes de Referência

```
Architect   → decisões de arquitetura e trade-offs
Dev         → implementação e refatoração
QA          → qualidade, testes, sinais de risco
PM/PO       → priorização, backlog, escopo
Copy Chief  → narrativa, promessa, PUV, mecanismo único
DevOps      → deploy, pipelines, releases
```

> Tudo configurado via **manifests e arquivos de agentes** dentro do OpenAiox.

---

## 🛠 Multi-Aplicações em Uma Só Rota

OpenAiox foi desenhado para **multi-aplicações em uma única rota de execução**.

Um único loop de agentes:
- Atua sobre **múltiplos apps**
- Toca projetos de **marketing**
- Integra com **serviços externos**
- Responde em **canais** (ex: WhatsApp)

### Exemplo de Fluxo

```bash
# Story: lançar um funil novo
open-aiox run story launch-funnel-openaios.md

# Por baixo:
# ├── Agents cloud projetam e implementam o app
# ├── Copy Chief gera a landing + emails + scripts
# └── OpenClaw ativa rotinas noturnas:
#       ├── revisa logs
#       ├── otimiza copy
#       ├── gera testes adicionais
#       └── notifica você no WhatsApp com o que mudou 📱
```

---

## ⚔️ Posicionamento Competitivo

```
┌──────────────────────────────────────────────────────────────────┐
│                        CICLO DE DESENVOLVIMENTO                   │
│                                                                    │
│   ANTES          │    DURANTE         │     DEPOIS                │
│   (Scaffolding)  │    (Dev Ativo)     │     (Manutenção)          │
│                  │                    │                           │
│   Synkra AIOS ✓  │  OpenAiox ✓✓✓     │  OpenAiox ✓✓✓           │
└──────────────────────────────────────────────────────────────────┘
```

> *"OpenClaw e Synkra AIOX são referências de mercado. Nós não competimos com eles — nós os usamos como base pra construir algo que eles sozinhos nunca seriam.*
>
> *O que não existia era alguém com visão suficiente pra pegar o melhor dos dois mundos e construir um ambiente completamente novo em cima disso.*
>
> **Nós construímos o OpenAIox."**

| | Synkra AIOS | OpenAiox |
|---|---|---|
| Scaffolding & Setup | ✅ | ✅ |
| Dev Ativo com Agentes | ❌ | ✅ |
| Persistência de Contexto | ❌ | ✅ |
| Autonomia Noturna | ❌ | ✅ |
| Integração com IDE | ❌ | ✅ |
| Multi-Aplicações | ❌ | ✅ |

---

## 🚀 Estado Atual — Pré-Lançamento

### Já existe e funciona

- [x] OpenAiox estruturado como framework de **Agent‑Driven Development**
- [x] OpenClaw refundado dentro do ambiente rodando o **Persistent Agent Loop**
- [x] Integrações com **WhatsApp e webchat** em cima de codebases reais
- [x] Times de agentes (**dev, product, copy, ops**) via manifests

### Em construção (onde o builder entra)

- [ ] Bibliotecas de stories para lançamento de produtos
- [ ] Stories para criação de funis completos
- [ ] Stories para operação recorrente de produtos existentes
- [ ] Dashboards do Persistent Agent Loop
- [ ] Onboarding guiado para nova codebase

---

## 🔑 Como Entrar Agora

> A pré não é "abrir sign‑up público e ver o caos".  
> É um programa **curado** para devs e builders que:

- já mexem com agents (**Claude, Codex, etc.**)
- querem operar em modo **AI‑native de verdade**
- entendem o valor de um **ambiente unificado** vs. dez ferramentas soltas

### O que você ganha

```
✦ Melhores agentes cloud + continuidade 24/7
✦ Orquestração dentro do workflow real
✦ Agente autônomo que conhece sua codebase
✦ Um ambiente ADD completamente unificado
```

**Se isso faz sentido pra você — entre em contato e faça parte da primeira leva de builders.**

---

## 🎯 PUV em Uma Linha

> **"Você coda com os melhores agentes cloud. Quando você fecha o notebook, o OpenAiox continua."**

---

<div align="center">

<br/>

---

*Desenvolvido por **Bruno Falcão** | **BF Labs** — Construindo o Futuro*

---

<br/>

</div>
