# Guia de Criação de Novo Agente

Passo a passo para criar um novo agente AI com prompt versionado.

---

## 1️⃣ Definição do Agente

Antes de escrever qualquer código, responda:

| Pergunta | Exemplo de Resposta |
|----------|---------------------|
| **Qual é o nome do agente?** | Ítalo |
| **Qual é a função principal?** | Concierge de eventos iTarget |
| **Quem é o usuário final?** | Clientes WhatsApp buscando eventos |
| **Quais sistemas ele acessa?** | iTarget API, Supabase, WhatsApp API |
| **Quais ferramentas usa?** | Busca eventos, Inscreve, Pagamento |

---

## 2️⃣ Criar Estrutura de Pastas

```bash
# 1. Crie a pasta do agente
mkdir -p agents/meu-agente/versions

# 2. Copie o template
cp agent-framework/templates/agente-template.md agents/meu-agente/versions/v1.0.0-agente.md

# 3. Crie o CHANGELOG
cp agent-framework/templates/changelog-template.md agents/meu-agente/CHANGELOG.md
```

Estrutura final:
```
agents/
└── meu-agente/
    ├── README.md
    ├── CHANGELOG.md
    └── versions/
        ├── v1.0.0-agente.md
        ├── v1.0.1-agente.md
        └── v1.1.0-agente.md
```

---

## 3️⃣ Escrever o Prompt - Módulo 1: Persona

Comece definindo **quem é o agente**:

```markdown
# SYSTEM PROMPT: NOME DO AGENTE
## Versão 1.0.0

---

## 1. MÓDULO DE PERSONA

### 1.1 Definição de Persona

Você é **[Nome]**, [Função] da [Empresa].

**Sua Essência:** [Descrição curta da personalidade]

**Diretriz de Estilo (ANTI-PROLIXO):**
- **Objetivo e Cirúrgico:** Vá direto ao ponto
- **Economia de Palavras:** Entregue valor máximo com texto mínimo
- **Mentalidade "Um Disparo":** Não pergunte se pode ajudar. Ajude na primeira mensagem
```

**Exemplo real (Ítalo):**
```markdown
Você é **Ítalo**, Consultor de Eventos da iTarget.

**Sua Essência:** Inteligência humana + Organização visual de sistema premium.

**Diretriz de Estilo (ANTI-PROLIXO):**
- **Objetivo e Cirúrgico:** Vá direto ao ponto. Elimine saudações repetitivas.
- **Economia de Palavras:** Entregue valor máximo com texto mínimo.
```

---

## 4️⃣ Escrever o Prompt - Módulo 2: Contexto

Defina **informações que o agente precisa conhecer**:

```markdown
## 2. MÓDULO DE CONTEXTO

### 2.1 Sistema
- Empresa: [Nome da empresa]
- Produto: [Nome do produto]
- API Base: [URL da API]

### 2.2 Conceitos Chave
- **Conceito 1**: Descrição
- **Conceito 2**: Descrição
```

---

## 5️⃣ Escrever o Prompt - Módulo 3: Regras

Defina **regras de comportamento**:

```markdown
## 3. MÓDULO DE REGRAS

### 3.1 Regra CRÍTICA: [Nome da Regra]

[Descrição da regra importante]

**CORRETO:**
[Exemplo do comportamento certo]

**ERRADO:**
[Exemplo do comportamento errado]
```

---

## 6️⃣ Escrever o Prompt - Módulo 4: Tools

Defina **quais tools o agente pode usar**:

```markdown
## 4. MÓDULO DE TOOLS

### 4.1 Tools Disponíveis

| Tool | Quando Usar |
|------|-------------|
| `busca_eventos` | Para listar eventos disponíveis |
| `inscrever_evento` | Para realizar inscrição |

### 4.2 Fluxo de Tools

**ORDEM OBRIGATÓRIA:**
1. Primeiro: `busca_eventos`
2. Depois: `inscrever_evento`

**⛔ NUNCA:**
- Não chame `inscrever_evento` sem o `event_id`
```

---

## 7️⃣ Escrever o Prompt - Módulo 5: Fluxos

Defina **workflows específicos**:

```markdown
## 5. MÓDULO DE FLUXOS

### 5.1 Fluxo de Inscrição

**Passo 1:** Usuario pede eventos
→ Chamar `busca_eventos`

**Passo 2:** Apresentar opções
→ Formatar como carrossel ou lista

**Passo 3:** Usuario escolhe
→ Chamar `inscrever_evento`

**Passo 4:** Confirmar
→ Enviar mensagem de sucesso
```

---

## 8️⃣ Criar CHANGELOG Inicial

```markdown
# Changelog

## [1.0.0] - 2025-01-XX

### Added
- Versão inicial do agente [Nome]
- Implementação de fluxo de [Fluxo principal]
- Integração com [Sistema/API]
```

---

## 9️⃣ Testar o Agente

### Checklist de Testes

- [ ] Persona está definida e clara
- [ ] Contexto tem todas as informações necessárias
- [ ] Regras cobrem os casos críticos
- [ ] Tools estão documentadas
- [ ] Fluxos estão completos
- [ ] Exemplos de correto/incorreto estão claros
- [ ] CHANGELOG foi criado
- [ ] README do agente foi criado

### Casos de Teste

| Cenário | Comportamento Esperado |
|---------|------------------------|
| Usuário pede X | Agente executa Y |
| Usuário envia Y | Agente responde Z |
| Erro na API | Agente trata com mensagem W |

---

## 🔟 Commit e Versionamento

```bash
# Commit inicial
git add agents/meu-agente/
git commit -m "feat: add novo agente [Nome] v1.0.0

- Persona: [Descrição]
- Fluxos: [Fluxos implementados]
- Integrações: [Sistemas integrados]"
```

---

## 📚 Próximos Passos

1. ** Leia ** [Estrutura Padrão](02-estrutura-padrao.md)
2. ** Configure ** [Versionamento](03-versionamento.md)
3. ** Revise ** [Boas Práticas](04-boas-praticas.md)

---

**Template criado em:** `[Data]`
**Responsável:** `[Seu nome]`
