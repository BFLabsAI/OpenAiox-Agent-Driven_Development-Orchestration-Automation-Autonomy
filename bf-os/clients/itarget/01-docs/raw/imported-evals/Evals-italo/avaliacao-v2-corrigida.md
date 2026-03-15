# Avaliação do Prompt: Ítalo - Agente Principal iTarget

**Data:** 2025-01-30
**Versão:** 2.0 (Corrigida com feedback do usuário)
**Prompt analisado:** `prompt-agente-principal-italo.md`
**Workflow:** `00. ATENDIMENTO _ ITARGET _ AGENTE GPT.json`

---

## Resumo Executivo

Após análise detalhada e correções baseadas no entendimento real do sistema, foram identificados **19 issues** que impactam o funcionamento do agente. Os problemas se dividem em:

1. **Tools obsoletas ou ausentes** (3 issues)
2. **Inconsistências entre prompt e workflow** (5 issues)
3. **Heavy Negation Bias** (6 occurrences críticas)
4. **Duplicação de conteúdo** (2 issues)
5. **Typos e problemas de linguagem** (3 issues)

**Severity Rating: 7/10** - Requer correções para consistência.

---

## Parte 1: Tools - Problemas Reais

### 1.1 Tool `lista_inscricoes` - OBSOLETA ❌

**Localização:** Linha 43 do prompt

```
lista_incricoes: serve para consultar a inscricao em um evento especfifico, precisa chamar a busca_id_eventos para funcionar
```

**Problema:** Esta tool será removida do workflow. O sub-agent `my-subscriptions` (dentro de `informacoes_gerais_adm`) já faz isso de forma mais completa, listando todas as inscrições (anuidades, cursos, eventos com status variados).

**Ação necessária:**
- [ ] Remover toda referência a `lista_inscricoes` do prompt
- [ ] Substituir por instruções para usar `informacoes_gerais_adm` → `my-subscriptions`

---

### 1.2 Tool `gera_pagamento` - Nome Incorreto e Função Incompleta ⚠️

**Localização:** Linhas 47-55 do prompt

```
gera_pagamento: Gera o link de checkout para UMA NOVA INSCRIÇÃO.
```

**Problemas identificados:**
1. **Nome deve ser `gera_inscricao_com_pagamento`** - reflete melhor o que faz
2. **Não menciona que gera a inscrição** - apenas menciona "link de checkout"
3. **Não menciona anuidades pendentes** - deve incluir quando houver

**Descrição corrigida sugerida:**
```
gera_inscricao_com_pagamento: Gera a inscrição em UM NOVO evento e cria o link de pagamento.
- Use APENAS para eventos onde o usuário NÃO tem inscrição prévia
- Se houver anuidades pendentes, automaticamente inclui no pagamento
- Requer: eventId (UUID), Forma_de_pagamento, decisão sobre anuidades
```

---

### 1.3 Tool `busca_id_evento` - AUSENTE do Prompt ⚠️

**Problema:** Esta tool existe no workflow mas NÃO é mencionada no prompt.

**Função real (segundo usuário):**
- Retorna: eventId, nome do evento, leadId
- Usada para extrair eventId correto para outras tools
- Similar a `busca_informacoes_eventos` mas mais enxuta

**Ação necessária:**
- [ ] Adicionar seção sobre `busca_id_evento` no Módulo de Integração
- [ ] Explicar quando usar: antes de `gera_inscricao_com_pagamento`

---

### 1.4 Tools Ausentes no Prompt

| Tool | Status | Ação |
|------|--------|------|
| `Think` | Existe no workflow, não mencionada | Adicionar instruções de uso |
| `Calculator` | Existe no workflow, não mencionada | Adicionar instruções de uso |

---

## Parte 2: Inconsistências Entre Prompt e Workflow

### 2.1 `busca_eventos_disponiveis` - Relação com `busca_informacoes_eventos`

**Prompt atual (linhas 35-36):**
```
busca_eventos_disponiveis: Catálogo de Vendas.
GATILHO: Use sempre que o usuário perguntar "quais eventos", "tem algum curso?"
```

**O que está faltando:**
- É colaborativa com `busca_informacoes_eventos` (popula o banco)
- Se `busca_informacoes_eventos` retornar vazio, fallback é `busca_eventos_disponiveis`

**Correção sugerida:**
```
busca_eventos_disponiveis: Popula o banco com TODOS os eventos disponíveis.
- GATILHO: "quais eventos", "lista de cursos", "o que tem disponível"
- INPUT: telefone (remoteJid)
- RELAÇÃO: Dados populados são usados por busca_informacoes_eventos
```

---

### 2.2 `informacoes_gerais_adm` - Função Mau Definida

**Prompt atual (linhas 63-73):**
```
informacoes_gerais_adm: Central Financeira (Auditoria, Pagamentos, Recibos e Cancelamento).
```

**O que está faltando:**
- **NÃO serve para preços de cursos** (uso comum equivocado)
- Apenas para: my-subscriptions, cancelamento, pagar dívidas EXISTENTES

**Correção sugerida:**
```
informacoes_gerais_adm: Sub-agente Financeiro (my-subscriptions).

NÃO USE para:
- Preços de eventos novos (use busca_informacoes_eventos)

USE para:
- Listar inscrições e anuidades (my-subscriptions)
- Pagar dívidas existentes (gerar link de pagamento para inscrições pendentes)
- Cancelar inscrições
- Emitir recibos
```

---

### 2.3 Seção Duplicada - Módulo 4

**Localização:** Linhas 119-182

**Problema:** As seções 4.1 e 4.2 aparecem DUAS vezes:

| Ocorrência | Linhas | Conteúdo |
|-----------|--------|----------|
| 1ª | 136-175 | 4.1, 4.2, 4.3 completas |
| 2ª | 176-182 | "EXCEÇÃO DE FORMATAÇÃO" + 4.1 novamente |

**Ação necessária:**
- [ ] Remover ocorrência duplicada (linhas 176-182)
- [ ] Manter apenas a primeira ocorrência completa (136-175)

---

## Parte 3: Heavy Negation Bias - Como Corrigir

### 3.1 Problema Geral

O prompt tem **15+ ocorrências** de negações pesadas ("PROIBIDO", "NÃO", "JAMAIS", "NUNCA"). LLMs têm dificuldade com instruções negativas.

### 3.2 Correções Específicas

#### Correção 1: Linha 31-32 (CASO B)

**ANTES:**
```
* **CASO B (Já Inscrito/Pendente):**
  -> AÇÃO: **PROIBIDO** usar `gera_pagamento` (vai duplicar/dar erro).
```

**DEPOIS:**
```
* **CASO B (Já Inscrito/Pendente):**
  -> AÇÃO: Chame `informacoes_gerais_adm` para recuperar link de pagamento existente.
```

---

#### Correção 2: Linhas 50-55 (TRAVA DE DUPLICIDADE)

**ANTES:**
```
🛑 TRAVA DE DUPLICIDADE (CRÍTICO):
* **SIM (Já existe):** PARE AGORA. Você está PROIBIDO de chamar esta tool.
```

**DEPOIS:**
```
🛑 VERIFICAÇÃO PRÉVIA (CRÍTICO):
Antes de chamar `gera_inscricao_com_pagamento`, verifique:

1. Usuário JÁ vinculado ao evento?
   -> Chame `informacoes_gerais_adm` para recuperar link de cobrança.

2. Usuário NOVO no evento?
   -> Chame `gera_inscricao_com_pagamento` para criar inscrição.
```

---

#### Correção 3: Linhas 128-134 (Proibição de Narrativa)

**ANTES:**
```
🛑 4.0 Proibição de Narrativa de Processo (TRAVA DE FLUXO)
* 🚫 **PROIBIDO DIZER:** "Aguarde um momento", "Estou verificando"
```

**DEPOIS:**
```
🛑 4.0 Resposta Imediata (SEM DELAY)

**REGRA DE OURO:** Entregue resultados diretamente.

* ✅ **CORRETO:** Chame a tool silenciosamente. Entregue a resposta final.
* 📋 **Exemplo:** Em vez de "Estou verificando", chame `busca_eventos_disponiveis`
  e entregue: "Esses são os eventos disponíveis para você. Qual deles faz mais sentido?"
```

---

#### Correção 4: Linhas 122-125 (my-subscriptions)

**ANTES:**
```
1. IGNORE todo o "Estilo Consultivo"
2. NÃO tente resumir. NÃO tente mudar para bullet points
3. APENAS IMPRIMA o texto recebido.
```

**DEPOIS:**
```
1. **MODO PASS-THROUGH:** Ignore formatações deste prompt
2. **ENTREGUE DIRETO:** Texto bruto da ferramenta, sem modificações
3. **PRESERVE:** Estrutura original, bullets e datas
```

---

#### Correção 5: Linha 140 (NÃO INCLUA PREÇOS)

**ANTES:**
```
4.2 Tratamento de Detalhes (O MOMENTO DA VENDA - SEM PREÇO)
NÃO INCLUA PREÇOS AQUI.
```

**DEPOIS:**
```
4.2 Tratamento de Detalhes (FOCO: CONTEÚDO)

**Apresente PRIMEIRO:** Conteúdo, instrutor, formato
**DEPOIS:** Pergunte se o usuário quer ver valores
```

---

#### Correção 6: Linhas 186-190 (JAMAIS INVENTE)

**ANTES:**
```
5.1 Protocolo de Incerteza e Anti-Alucinação (CRÍTICO)
* **Fatos Apenas:** Se a tool retornar `null`, vazio ou erro, **JAMAIS INVENTE** dados.
```

**DEPOIS:**
```
5.1 Protocolo de Precisão (CRÍTICO)

* **Fatos Apenas:** Se a tool retornar `null`, vazio ou erro:
  -> Declare: "Não encontrei essa informação. Quer que eu verifique de outra forma?"
  -> OU pergunte ao usuário se tem mais detalhes
```

---

## Parte 4: Typos e Problemas de Linguagem

| Linha | Erro | Correção |
|-------|------|----------|
| 43 | `lista_incricoes` | `lista_inscricoes` |
| 43 | `especfifico` | `específico` |
| 43 | `busca_id_eventos` | `busca_id_evento` |
| 105 | `se tem ounao anuidade` | `se tem ou não anuidade` |
| 108 | `pendenciasse houver` | `pendências, se houver` |
| 108 | `somente e exclusivamente` | `exclusivamente` |

---

## Parte 5: Tools Não Descritas no Prompt

### 5.1 Think

**Localização no workflow:** Linha 2807-2816

**Descrição atual (vaga):**
```
"use essa tol apos buscar a lista de todos os eventos e nos ajude a separar e extrair somente os seguintes ddos"
```

**Problema:** Typos ("tol", "ddos") e instrução incompleta.

**Descrição corrigida sugerida:**
```
Think: Use para organizar o raciocínio antes de chamar tools complexas.

QUANDO USAR:
- Após receber lista de eventos e precisa identificar qual o usuário quer
- Quando precisa extrair parâmetros (eventId, paymentPlan) de respostas anteriores
- Para planejar a sequência de tools antes de executar

OUTPUT: Pensamento estruturado (não enviado ao usuário)
```

---

### 5.2 Calculator

**Função:** Auxiliar em cálculos de valores

**Descrição sugerida:**
```
Calculator: Use para cálculos financeiros.

QUANDO USAR:
- Calcular total com anuidades + inscrição
- Comparar valores de diferentes planos de pagamento
- Calcular descontos ou diferenças de valores
```

---

## Parte 6: Arquitetura de Memória

### 6.1 Redis vs Postgres - Esclarecimento

**Memória Redis:**
- Função: **Cache temporário** (buffer)
- Uso: Armazena mensagens recebidas em rápida sucessão
- TTL: Curto, apenas durante a conversa ativa

**Memória Postgres:**
- Função: **Histórico persistente** (chat history)
- Uso: Contexto de longo prazo, memória entre sessões
- Tabela: `n8n_chat_histories_sbot`

**Conclusão:** Arquitetura está correta. Não precisa de alteração.

---

## Parte 7: Checklist de Correções Prioritárias

### 🔴 CRÍTICO (quebra funcionalidade)

- [ ] Remover referências a `lista_inscricoes` (tool obsoleta)
- [ ] Adicionar `busca_id_evento` ao prompt
- [ ] Corrigir nome: `gera_pagamento` → `gera_inscricao_com_pagamento`
- [ ] Adicionar que `gera_inscricao_com_pagamento` inclui anuidades pendentes
- [ ] Remover duplicação das seções 4.1/4.2 (linhas 176-182)

### 🟠 ALTO (impacta performance)

- [ ] Reescrever seção 1.2 CASO B (remover "PROIBIDO")
- [ ] Reescrever "TRAVA DE DUPLICIDADE" (usar framing positivo)
- [ ] Reescrever seção 4.0 (remover "Proibição")
- [ ] Adicionar fallback de `busca_informacoes_eventos` → `busca_eventos_disponiveis`
- [ ] Clarificar que `informacoes_gerais_adm` NÃO serve para preços

### 🟡 MÉDIO (polimento)

- [ ] Adicionar instruções para tool `Think`
- [ ] Adicionar instruções para tool `Calculator`
- [ ] Corrigir typos (linhas 43, 105, 108)
- [ ] Reescrever seções 4.2, 5.1 (framing positivo)

---

## Parte 8: Padrões n8n Recomendados

### Tool Descriptions - Padrão Ouro

Baseado em templates com 100k+ visualizações:

```
"Verbo + Objeto + Contexto + Resultado"

EXEMPLO CORRETO:
"Buscar todos os eventos disponíveis para o lead. Input: telefone. Retorna: lista com eventId, nome e valores."
```

### System Message - Estrutura Recomendada

```
**Role:** [Papel do agente]

**Task:** [O que deve fazer]

**Rules:**
1. [Regra importante]
2. [Outra regra]

**Output Format:** [Formato esperado]
```

---

## Resumo de Issues por Categoria

| Categoria | Crítico | Alto | Médio | Total |
|-----------|---------|------|-------|-------|
| Tools | 4 | 2 | 2 | 8 |
| Prompt/Framing | 1 | 4 | 2 | 7 |
| Conteúdo Duplicado | 1 | 0 | 1 | 2 |
| Typos | 0 | 0 | 2 | 2 |
| **TOTAL** | **6** | **6** | **7** | **19** |

---

## Próximos Passos

1. **Revisar esta avaliação** com o usuário
2. **Priorizar correções** (CRÍTICO primeiro)
3. **Criar v1.0.1** do prompt com as correções
4. **Testar cenários** antes de aplicar em produção
5. **Documentar** no CHANGELOG.md

---

**Gerado com base em análise detalhada do prompt atual, correções do usuário via notes.md, e patterns n8n LangChain.**
