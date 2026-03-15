# Agent Framework

Framework padronizado para criação e manutenção de **Agentes AI com Prompts Versionados** para **múltiplos clientes**.

---

## 📋 Estrutura

```
agent-framework/
├── README.md                    # Este arquivo - visão geral do framework
├── CHANGELOG.md                 # Histórico de mudanças do FRAMEWORK
│
├── docs/                        # Documentação GERAL (vale para TODOS clientes)
│   ├── 01-criacao-agente.md     # Guia passo a passo
│   ├── 02-estrutura-padrao.md   # Estrutura de um agente
│   ├── 03-versionamento.md      # Como versionar prompts
│   └── 04-boas-praticas.md      # Boas práticas
│
├── templates/                   # Templates para novos agentes
│   ├── agente-template.md       # Template base de agente
│   └── changelog-template.md    # Template de CHANGELOG
│
├── skills/                      # Skills reutilizáveis (globais)
│   ├── n8n/                     # Skills do n8n-mcp-skills
│   └── prompts/                 # Skills de engenharia de prompts
│
└── clientes/                    # 📁 UM CLIENTE = UMA PASTA
    │
    ├── [cliente-a]/             # Exemplo: itarget
    │   ├── README.md            # Visão geral do cliente
    │   ├── CHANGELOG.md         # Mudanças específicas do cliente
    │   ├── docs/                # Documentação ESPECÍFICA do cliente
    │   │   ├── contexto.md      # Contexto do negócio
    │   │   ├── integracoes.md   # APIs e sistemas
    │   │   └── diretrizes.md    # Diretrizes específicas
    │   │
    │   └── agentes/             # 🤖 Todos os agentes do cliente
    │       ├── agente-01/
    │       │   ├── versions/
    │       │   │   ├── v1.0.0-agente.md
    │       │   │   ├── v1.1.0-agente.md
    │       │   │   └── v1.2.0-agente.md
    │       │   └── CHANGELOG.md
    │       │
    │       └── agente-02/
    │           ├── versions/
    │           └── CHANGELOG.md
    │
    ├── [cliente-b]/
    │   └── ...
    │
    └── [cliente-c]/
        └── ...
```

---

## 🚀 Quick Start - Novo Cliente

```bash
# 1. Crie a pasta do cliente
mkdir -p clientes/meu-cliente/{docs,agentes}

# 2. Copie o README template (ajuste para o cliente)
cp templates/cliente-readme-template.md clientes/meu-cliente/README.md

# 3. Crie a documentação específica
# - docs/contexto.md (sobre o negócio do cliente)
# - docs/integracoes.md (APIs, sistemas)
# - docs/diretrizes.md (regras específicas)
```

## 🚀 Quick Start - Novo Agente (Cliente Existente)

```bash
# 1. Entre na pasta do cliente
cd clientes/[cliente-existente]/agentes

# 2. Crie pasta do agente
mkdir -p meu-novo-agente/versions

# 3. Copie o template
cp ../../templates/agente-template.md meu-novo-agente/versions/v1.0.0-agente.md
cp ../../templates/changelog-template.md meu-novo-agente/CHANGELOG.md

# 4. Siga o guia
# ../../docs/01-criacao-agente.md
```

---

## 📦 Conceitos Principais

### Organização Multi-Cliente

| Nível | Descrição | Exemplo |
|-------|-----------|---------|
| **Framework** | Documentação GERAL, vale pra todos | Como versionar prompts |
| **Cliente** | Contexto específico do negócio | iTarget vende cursos |
| **Agente** | Prompt específico + versões | Ítalo: concierge de eventos |

### Versão do Prompt

Cada agente tem arquivos de prompt versionados:
```
agentes/italo/versions/
├── v1.0.0-agente.md
├── v1.1.0-agente.md
└── v1.3.8-agente.md
```

### Estrutura de um Prompt

Todo prompt segue o padrão:
1. **Módulo de Persona** - Quem é o agente
2. **Módulo de Contexto** - Informações do sistema
3. **Módulo de Regras** - Regras de comportamento
4. **Módulo de Tools** - Definição de ferramentas
5. **Módulo de Fluxos** - Workflows específicos

---

## 📚 Documentação

### Geral (Framework)

| Documento | Descrição |
|-----------|-----------|
| [01 - Criação de Agente](docs/01-criacao-agente.md) | Passo a passo para criar novo agente |
| [02 - Estrutura Padrão](docs/02-estrutura-padrao.md) | Anatomia de um prompt de agente |
| [03 - Versionamento](docs/03-versionamento.md) | Como versionar prompts corretamente |
| [04 - Boas Práticas](docs/04-boas-praticas.md) | Dicas e anti-padrões |

### Por Cliente

Cada pasta de cliente tem sua própria documentação em `docs/`:
- **contexto.md** - Sobre o negócio, público-alvo, produtos
- **integracoes.md** - APIs, bancos de dados, sistemas legados
- **diretrizes.md** - Regras específicas do cliente

---

## 🎯 Exemplo Real

Veja o cliente **iTarget** em `clientes/italo/` como exemplo completo:
- Agente Ítalo (Concierge de Eventos)
- Documentação específica
- CHANGELOG do cliente

---

## 📁 Estrutura de um Cliente

```
clientes/[nome-do-cliente]/
│
├── README.md                 # Visão geral do cliente
├── CHANGELOG.md              # Mudanças específicas do cliente
│
├── docs/                     # Documentação ESPECÍFICA
│   ├── contexto.md           # Sobre o negócio
│   ├── integracoes.md        # APIs e sistemas
│   └── diretrizes.md         # Regras específicas
│
└── agentes/                  # Todos os agentes do cliente
    ├── agente-01/
    │   ├── versions/
    │   │   ├── v1.0.0-agente.md
    │   │   ├── v1.1.0-agente.md
    │   │   └── v1.2.0-agente.md
    │   └── CHANGELOG.md
    │
    └── agente-02/
        └── ...
```

---

## 🔧 Fluxo de Trabalho

### Para Novo Cliente

1. Crie pasta em `clientes/[nome]/`
2. Documente contexto em `docs/contexto.md`
3. Liste integrações em `docs/integracoes.md`
4. Crie primeiro agente usando templates

### Para Novo Agente

1. Copie template para `clientes/[cliente]/agentes/[novo-agente]/`
2. Adapte módulos (persona, contexto, regras, tools, fluxos)
3. Use documentação específica do cliente como referência
4. Mantenha CHANGELOG atualizado

---

## ✅ Checklist

### Novo Cliente
- [ ] Pasta criada em `clientes/`
- [ ] `docs/contexto.md` preenchido
- [ ] `docs/integracoes.md` preenchido
- [ ] `docs/diretrizes.md` preenchido
- [ ] README.md do cliente criado

### Novo Agente
- [ ] Pasta criada em `clientes/[cliente]/agentes/`
- [ ] Template copiado e adaptado
- [ ] Persona definida
- [ ] Contexto do cliente aplicado
- [ ] Tools documentadas
- [ ] Fluxos mapeados
- [ ] CHANGELOG iniciado

---

**v1.0.0** - Framework inicial - Suporte a múltiplos clientes
