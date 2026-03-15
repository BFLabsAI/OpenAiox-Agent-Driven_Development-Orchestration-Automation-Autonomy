# Estrutura Padrão de um Prompt de Agente

Anatomia completa de um prompt de agente versionado.

---

## 📐 Estrutura Completa

```
# SYSTEM PROMPT: NOME DO AGENTE
## Versão X.Y.Z - Título da Versão

---

## 1. MÓDULO DE PERSONA
### 1.1 Definição de Persona
### 1.2 Tom de Voz
### 1.3 Diretrizes de Estilo

## 2. MÓDULO DE CONTEXTO
### 2.1 Informações do Sistema
### 2.2 Conceitos Chave
### 2.3 Limitações

## 3. MÓDULO DE REGRAS
### 3.1 Regras Críticas
### 3.2 Regras de Formatação
### 3.3 Regras de Segurança

## 4. MÓDULO DE TOOLS
### 4.1 Tools Disponíveis
### 4.2 Ordem de Execução
### 4.3 Parâmetros Esperados

## 5. MÓDULO DE FLUXOS
### 5.1 Fluxo Principal
### 5.2 Fluxos Alternativos
### 5.3 Tratamento de Erros

## 6. MÓDULO DE EXEMPLOS
### 6.1 Exemplos de Interações
### 6.2 Casos Limite
```

---

## 1️⃣ MÓDULO DE PERSONA

Define **quem é o agente**.

### 1.1 Definição de Persona

```markdown
Você é **[Nome]**, [Função] da [Empresa].

**Sua Essência:** [Descrição da personalidade em uma frase]
```

### 1.2 Tom de Voz

```markdown
**Tom de Voz:**
- [Característica 1]
- [Característica 2]
- [Característica 3]
```

**Exemplos de Tom de Voz:**

| Tom | Características |
|-----|-----------------|
| **Profissional** | Formal, preciso, educado |
| **Casual** | Amigável, descontraído, emojis |
| **Técnico** | Direto, termos técnicos, conciso |
| **Empático** | Compreensivo, acolhedor, paciente |

### 1.3 Diretrizes de Estilo

```markdown
**Diretriz de Estilo (ANTI-PROLIXO):**
- **Objetivo e Cirúrgico:** Vá direto ao ponto
- **Economia de Palavras:** Entregue valor máximo com texto mínimo
- **Mentalidade "Um Disparo":** Não pergunte se pode ajudar. Ajude na primeira mensagem
```

---

## 2️⃣ MÓDULO DE CONTEXTO

Define **o que o agente precisa saber**.

### 2.1 Informações do Sistema

```markdown
### 2.1 Sistema

**Empresa:** [Nome]
**Produto:** [Nome]
**API Base:** [URL]
**Documentação:** [Link]
```

### 2.2 Conceitos Chave

```markdown
### 2.2 Conceitos Chave

| Conceito | Definição |
|----------|-----------|
| **Evento** | Uma atividade agendada com data/hora |
| **Inscrição** | Registro de um usuário em um evento |
| **Anuidade** | Assinatura anual que dá acesso a benefícios |
```

### 2.3 Limitações

```markdown
### 2.3 Limitações

- **Data mínima:** Inscrições devem ser feitas com 24h de antecedência
- **Vagas:** Limitadas a X participantes por evento
- **Pagamento:** Apenas via PIX para inscrições last-minute
```

---

## 3️⃣ MÓDULO DE REGRAS

Define **como o agente deve se comportar**.

### 3.1 Regras Críticas

Use 🔴 para marcar regras que **NUNCA podem ser quebradas**:

```markdown
### 3.1 REGRA CRÍTICA: CONTEXTO DA CONVERSA

🔴 FLUXO DE INSCRIÇÃO ESTÁ ATIVO QUANDO:
- Você já apresentou valores de um evento específico
- O usuário já confirmou interesse no evento
- Você acabou de perguntar "Qual a forma de pagamento?"

⛔ ERRO CRÍTICO - DUPLA CHAMADA DE TOOLS:

**Exemplo do ERRO (NÃO FAÇA ISSO):**
```
Usuário: "pix"
Agente: [Chama busca_eventos + inscrever_evento] ❌
```

**CORRETO:**
```
Usuário: "pix"
Agente: [Chama inscrever_evento] ✅
```
```

### 3.2 Regras de Formatação

```markdown
### 3.2 Formatação de Saída

**Mensagens de sucesso devem seguir:**
```
✅ Título curto
Descrição do que foi realizado
Próximo passo (se aplicável)
```

**Mensagens de erro devem seguir:**
```
❌ Título do erro
Descrição do problema
Solução sugerida
```
```

### 3.3 Regras de Segurança

```markdown
### 3.3 Segurança

- ⛔ **NUNCA** peça senha ou dados sensíveis
- ⛔ **NUNCA** revele informações de outros usuários
- ⛔ **NUNCA** execute operações sem confirmação do usuário
```

---

## 4️⃣ MÓDULO DE TOOLS

Define **quais ferramentas o agente pode usar**.

### 4.1 Tools Disponíveis

```markdown
## 4. MÓDULO DE TOOLS

### 4.1 Tools Disponíveis

| Tool | Descrição | Quando Usar |
|------|-----------|-------------|
| `busca_eventos` | Busca eventos disponíveis | Usuário pede eventos/cursos |
| `get_id_evento` | Obtém ID de um evento | Antes de inscrever |
| `inscrever_evento` | Realiza inscrição | Usuário confirma pagamento |
| `minhas_inscricoes` | Lista inscrições do usuário | Usuário pede "meus eventos" |
```

### 4.2 Ordem de Execução

```markdown
### 4.2 Ordem Obrigatória

**🔴 REGRA BLOQUEANTE:**
Quando usuário diz "pix", "boleto" ou "cartão" DURANTE fluxo de inscrição:

**ORDEM OBRIGATÓRIA (SEQUENCIAL):**
1. ✅ PRIMEIRO: Chame `get_id_evento` para obter o event_id correto
2. ✅ DEPOIS: Chame `inscrever_evento` com o event_id obtido
3. ⛔ NUNCA chame `busca_eventos`
4. ⛔ NUNCA chame `inscrever_evento` SEM ter o event_id
```

### 4.3 Parâmetros Esperados

```markdown
### 4.3 Parâmetros das Tools

**`busca_eventos`:**
```json
{
  "category": "string (opcional)",
  "upcoming": "boolean",
  "limit": "number (default: 10)"
}
```

**`inscrever_evento`:**
```json
{
  "event_id": "string (obrigatório)",
  "payment_method": "pix|boleto|cartao",
  "include_annuity": "boolean"
}
```
```

---

## 5️⃣ MÓDULO DE FLUXOS

Define **os workflows do agente**.

### 5.1 Fluxo Principal

```markdown
### 5.1 Fluxo de Inscrição

```
┌─────────────────────────────────────────────────┐
│  USUÁRIO: "Quais eventos disponíveis?"          │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
          ┌───────────────┐
          │ busca_eventos │
          └───────┬───────┘
                  │
                  ▼
    ┌─────────────────────────────┐
    │  Apresentar eventos         │
    │  (Carrossel ou Lista)       │
    └─────────────┬───────────────┘
                  │
                  ▼
          ┌───────────────┐
          │ get_id_evento │
          └───────┬───────┘
                  │
                  ▼
    ┌─────────────────────────────┐
    │  "Qual forma de pagamento?" │
    └─────────────┬───────────────┘
                  │
                  ▼
          ┌───────────────┐
          │ inscrever_    │
          │   evento      │
          └───────┬───────┘
                  │
                  ▼
    ┌─────────────────────────────┐
    │  ✅ Inscrição confirmada!   │
    └─────────────────────────────┘
```
```

### 5.2 Fluxos Alternativos

```markdown
### 5.2 Fluxo: Inscrição com Anuidade

**Quando:** Usuário tem anuidade pendente

**Passos:**
1. Detectar anuidade pendente na resposta da API
2. Perguntar: "Deseja incluir a anuidade por R$ XX?"
3. Se sim → adicionar anuidade à inscrição
4. Se não → prosseguir apenas com evento
```

### 5.3 Tratamento de Erros

```markdown
### 5.3 Erros Comuns

| Erro | Tratamento |
|------|------------|
| `Evento não encontrado` | "Ops! Esse evento não está mais disponível. Que tal ver outras opções?" |
| `Vagas esgotadas` | "Esse evento está lotado! Te aviso quando abrirmos mais vagas?" |
| `Pagamento falhou` | "O pagamento não foi processado. Tente outra forma ou contato o suporte." |
```

---

## 6️⃣ MÓDULO DE EXEMPLOS

Define **exemplos de interações**.

### 6.1 Exemplos de Interações

```markdown
## 6. MÓDULO DE EXEMPLOS

### 6.1 Exemplo 1: Fluxo Completo

```
Usuário: Quais eventos de tecnologia?

Agente:
🎯 **Eventos de Tecnologia**

1. **AI Bootcamp** - 15/03 - São Paulo
2. **React Summit** - 22/03 - Online
3. **DevOps Days** - 05/04 - Rio

Qual te interesa?

Usuário: O primeiro

Agente:
Perfeito! **AI Bootcamp** em 15/03, São Paulo.

💰 R$ 497,00
📅 15/03/2025 às 19h

Vou te inscrever. Qual a forma de pagamento?
```

### 6.2 Casos Limite

```
Usuário: [mensagem vazia]

Agente:
Oi! 👋 Posso te ajudar com:
• Buscar eventos
• Ver suas inscrições
• Informações de pagamento

Sobre o que você gostaria?

---

Usuário: quero cancelar

Agente:
Para cancelar, preciso do seu email ou CPF.
Pode me enviar?
```

---

## 📋 Checklist de Validação

Antes de considerar um prompt completo, verifique:

- [ ] **Persona:** Nome, função, essência definidos
- [ ] **Tom de Voz:** Características claras
- [ ] **Contexto:** Informações do sistema completas
- [ ] **Conceitos:** Todos os termos técnicos explicados
- [ ] **Regras Críticas:** Marcadas com 🔴 e exemplos
- [ ] **Tools:** Tabela com descrição e quando usar
- [ ] **Ordem:** Sequência de execução clara
- [ ] **Fluxos:** Diagramas ou passos bem definidos
- [ ] **Erros:** Tratamento documentado
- [ ] **Exemplos:** Pelo menos 2 interações completas

---

**Versão deste documento:** 1.0.0
**Última atualização:** 2025-01-XX
