# Changelog - Prompt Ítalo (Agente Principal iTarget)

Este arquivo rastreia todas as alterações feitas no prompt do agente principal.

---

## [1.3.8] - 2026-02-05 (Correção Obrigatória de Recibos)

**Tipo:** FIX CRÍTICO - Obrigatoriedade de chamar tool para recibos
**Status:** 🟡 Testing
**Arquivo:** `v1.3.8-prompt-agente-principal-italo.md`

**Problema Identificado:**
O agente estava enviando links de pagamento aleatórios ou incorretos em vez dos recibos corretos quando solicitado. O agente confiava na memória da conversa em vez de consultar a tool `minhas_inscricoes` para obter o `link_receipt` correto da tabela.

**Exemplo do ERRO:**
```
Usuário: "pode enviar meu recibo?"
Agente: "Aqui está: https://itarget.com.br/pagamento/aleatorio" ❌ ERRADO
```

**Alterações:**

### [CRÍTICO] Seção 2.3 - minhas_inscricoes
- [ADD] **Regra Crítica de Recibos** com destaque ⛔⛔⛔
- [ADD] OBRIGATÓRIO: SEMPRE chamar `minhas_inscricoes` para recibos
- [ADD] Proibição explícita: NUNCA envie links da memória/conversação
- [ADD] Exemplos de ERRO vs CORRETO
- [UPDATE] Tabela de Filtro de Intent com destaque para recibos

### [CRÍTICO] Novo Cenário 10 - Solicitação de Recibo
- [ADD] Fluxo completo obrigatório para solicitações de recibo
- [ADD] Reiteração da proibição de usar links da memória
- [ADD] Exemplos de interação correta

### [CRÍTICO] Seção 4.1 - Anti-Alucinação
- [ADD] Linha específica na tabela: "Recibos/Comprovantes" → Só envie APÓS chamar `minhas_inscricoes`

### [CRÍTICO] Seção 4.2 - Proibição de Memória
- [ADD] "recibo", "comprovante", "2ª via" na lista de gatilhos obrigatórios
- [ADD] Alerta específico: NUNCA envie links da memória

### [CRÍTICO] Seção 4.3 - Base de Conhecimento
- [ADD] Linha na tabela: Recibos/Comprovantes → `minhas_inscricoes` (OBRIGATÓRIO)

### [CRÍTICO] Seção 5.1 - Tabela de Decisão (Contexto)
- [ADD] Nova linha: "RECIBOS/COMPROVANTES" → `minhas_inscricoes` (OBRIGATÓRIO)

### [CRÍTICO] Seção 5.2 - Tabela de Decisão
- [ADD] Destaque especial **negrito** para recibos
- [ADD] Gatilhos: "recibos", "comprovantes", "2ª via" → OBRIGATÓRIO chamar tool
- [ADD] Gatilhos específicos: "recibo do curso X", "comprovante de Y"

### [CRÍTICO] Seção 6 - Estrutura Simplificada
- [UPDATE] Descrição da tool `minhas_inscricoes` inclui `link_receipt`
- [ADD] Novo "Fluxo de Solicitação de Recibo"
- [ADD] Alerta final reforçado: NUNCA envie links da memória

### [CRÍTICO] Seção 8 - Resumo das Correções
- [ADD] Seção completa documentando todas as mudanças da v1.3.8
- [ADD] Lista de testes necessários

**Regra de Ouro da v1.3.8:**
> ⛔⛔⛔ **NUNCA envie links de recibo da memória. SEMPRE chame `minhas_inscricoes` para obter o `link_receipt` correto.** ⛔⛔⛔

**Testes Necessários:**
- [ ] "meu recibo" → DEVE chamar `minhas_inscricoes`
- [ ] "comprovante" → DEVE chamar `minhas_inscricoes`
- [ ] "2ª via" → DEVE chamar `minhas_inscricoes`
- [ ] "recibo do curso X" → DEVE chamar tool e filtrar
- [ ] Link enviado é o `link_receipt` da tool, não da memória
- [ ] Cada inscrição tem seu recibo específico

---

## [1.3.7] - 2026-02-04 (Base de Conhecimento - RAG)

**Tipo:** FEATURE - Nova base de conhecimento com busca RAG
**Status:** 🟡 Testing
**Arquivo:** `v1.3.7-prompt-agente-principal-italo.md`

**Alterações:**

### [NOVO] Seção 2.6 - Base de Conhecimento (2 novas tools)
- [ADD] `buscar_documentos_itarget` - Busca informações sobre a própria iTarget
- [ADD] `buscar_documentos_itarget_clientes` - Busca informações sobre clientes da iTarget

### [NOVO] Seção 3 - Cenário 8 (Dúvidas sobre a iTarget)
- [ADD] Fluxo para dúvidas sobre a empresa, políticas, benefícios

### [NOVO] Seção 3 - Cenário 9 (Dúvidas sobre Clientes)
- [ADD] Fluxo para dúvidas sobre clientes específicos da iTarget

### [CRÍTICO] Seção 4 - Regras de Segurança
- [ADD] Seção 4.3 - "Base de Conhecimento - Quando Usar"
- [ADD] Tabela de decisão para tipos de dúvida

### [CRÍTICO] Seção 5.1 - Importante: CONTEXTO é tudo
- [ADD] Linhas para dúvidas sobre iTarget e clientes na tabela de contexto

### [CRÍTICO] Seção 5.2 - Tabela de Decisão
- [ADD] "o que é iTarget", "benefícios" → `buscar_documentos_itarget`
- [ADD] "cliente X", "cases" → `buscar_documentos_itarget_clientes`

### [CRÍTICO] Seção 6 - Estrutura Simplificada
- [UPDATE] Contagem de tools: 7 → 9
- [ADD] Novas tools na tabela
- [ADD] Fluxo de Base de Conhecimento (NOVO)

**Descrição das novas tools:**

**`buscar_documentos_itarget`:**
- Busca informações sobre a própria iTarget
- Input: query (pergunta ou termo de busca)
- Quando usar: dúvidas sobre a empresa, políticas, benefícios, regras

**`buscar_documentos_itarget_clientes`:**
- Busca informações sobre clientes da iTarget
- Input: query (nome do cliente ou pergunta)
- Quando usar: "o que sabe sobre o cliente X", cases, parcerias

**Regra importante:**
- ⛔⛔⛔ NUNCA invente informações sobre a iTarget ou seus clientes
- ⛔⛔⛔ SEMPRE que não souber, busque na base de conhecimento

**Testes Necessários:**
- [ ] Usuário pergunta "o que é iTarget" → `buscar_documentos_itarget`
- [ ] Usuário pergunta "cliente X" → `buscar_documentos_itarget_clientes`
- [ ] Confirmação que o agente NÃO inventa informações sobre iTarget/clientes

---

## [1.3.6] - 2026-02-04 (Nova Ferramenta de Pagamento de Pendências + Padrão Underscore)

**Tipo:** FEATURE + FIX - Novas tools para pagamento de pendências + padronização de nomes
**Status:** 🟡 Testing
**Arquivo:** `v1.3.6-prompt-agente-principal-italo.md`

**Alterações:**

### [NOVO] Seção 2.5 - Pagamento de Pendências (2 novas tools)
- [ADD] `get_account_receive_id` - Retorna nome, id e account_receive_id das pendências
- [ADD] `pagar_inscricao_ou_anuidade` - Gera link de pagamento para inscrições JÁ existentes
- [ADD] Descrição completa da tool seguindo padrão fornecido pelo usuário

### [CRÍTICO] Seção 2.2 - inscrever_evento
- [ADD] "⛔⛔⛔ REGRA: Esta tool SOMENTE funciona para NOVAS inscrições. NUNCA use para gerar link de pagamento de inscrições JÁ existentes. Para isso, use `pagar_inscricao_ou_anuidade`."
- [UPDATE] Distinção clara entre NOVA inscrição vs PAGAR pendência

### [CRÍTICO] Seção 2.3 - minhas_inscricoes
- [ADD] account_receive_id no retorno da tool

### [CRÍTICO] Seção 3 - Cenário 6 (NOVO - Pagamento de Pendência)
- [REESCREITA] Cenário 6 com fluxo completo de 6 passos
- [ADD] Passo 2: `get_account_receive_id` (obter account_receive_id)
- [ADD] Passo 5: `pagar_inscricao_ou_anuidade`
- [ADD] Regra de UM link por vez com repetição se necessário

### [CRÍTICO] Seção 5.1 - Tabela de Decisão
- [UPDATE] "INÍCIO" + "pix/pagar/boleto" → `minhas_inscricoes` → `get_account_receive_id` → `pagar_inscricao_ou_anuidade`
- [ADD] "pendências", "dívidas", "oque devo" → fluxo completo de pagamento

### [CRÍTICO] Seção 6 - Estrutura Simplificada
- [UPDATE] Contagem de tools: 5 → 7
- [ADD] Novas tools na tabela
- [ADD] Fluxo de Pagamento de Pendências (NOVO)

### [PADRÃO] Nomenclatura de Tools (Underscore)
- [RENAME] Todas as tools agora usam underscore (_) em vez de hífen (-)
- [RENAME] `busca-evento-id` → `get_id_evento`
- [RENAME] `busca-account-receive` → `get_account_receive_id`
- [RENAME] `inscrever-evento` → `inscrever_evento`
- [RENAME] `minhas-inscricoes` → `minhas_inscricoes`
- [RENAME] `busca-eventos-disponiveis` → `busca_eventos_disponiveis`
- [RENAME] `busca-informacoes-evento` → `busca_informacoes_evento`
- [RENAME] `cancela-inscricao` → `cancela_inscricao`

**Description da tool `pagar_inscricao_ou_anuidade`:**
```
Chame esta ferramenta assim que o usuário confirmar a forma de pagamento para gerar o link de pagamento de inscrições JÁ existentes ou anuidades pendentes. A entrada deve ser um objeto JSON contendo os dados de telefone, account_receive_id da inscrição/anuidade a ser paga e forma de pagamento. Esta ferramenta SOMENTE gera link de pagamento para inscrições que o usuário JÁ possui (pendentes de pagamento), não serve para novas inscrições (use `inscrever_evento` para novas inscrições). É possível gerar apenas UM link de pagamento por vez. Se o usuário precisar pagar mais de uma item, processe uma ferramenta de cada vez.
```

**Regras adicionadas:**
- ⛔⛔⛔ REGRA: Esta tool SOMENTE funciona para inscrições JÁ existentes. NUNCA use para NOVAS inscrições. Para novas inscrições, use `inscrever_evento`.
- ⛔⛔⛔ REGRA: É possível gerar APENAS UM link de pagamento por vez. Se o usuário precisar pagar mais de uma item, processe uma ferramenta de cada vez.

**Problemas Corrigidos:**
1. Não havia forma de gerar link de pagamento para inscrições/anuidades pendentes. Apenas novas inscrições eram possíveis via `inscrever_evento`.
2. Nomenclatura inconsistente de tools (hífens misturados com underscores). Agora todas usam underscore.

**Testes Necessários:**
- [ ] Usuário diz "quero pagar pendência" → `minhas_inscricoes` → `get_account_receive_id` → `pagar_inscricao_ou_anuidade`
- [ ] Usuário com múltiplas pendências → processar uma por vez
- [ ] Confirmação que `inscrever_evento` NÃO é usado para pendências

---

## [1.3.5] - 2026-02-04 (Obrigatoriedade de busca-evento-id Antes de Inscrever)

**Tipo:** FIX - Correção CRÍTICA de fluxo
**Status:** 🟡 Testing
**Arquivo:** `v1.3.5-prompt-agente-principal-italo.md`

**Alterações:**

### [CRÍTICO] Seção 1.2 - ORDEM OBRIGATÓRIA (SEQUENCIAL)
- [ADD] "ORDEM OBRIGATÓRIA (SEQUENCIAL)" com passo a passo explícito
- [ADD] Exemplo CORRIGIDO mostrando: `busca-evento-id` → `inscrever-evento`
- [ADD] "NUNCA chame `inscrever-evento` SEM ter o event_id"

### [CRÍTICO] Seção 2.2 - inscrever-evento
- [ADD] "⛔⛔⛔ REGRA CRÍTICA: NUNCA chame esta tool SEM PRIMEIRO chamar `busca-evento-id` ⛔⛔⛔"
- [UPDATE] FLUXO OBRIGATÓRIO: passo 6 = PRIMEIRO busca-evento-id, passo 7 = DEPOIS inscrever-evento
- [ADD] "NUNCA chame inscrever-evento sem o event_id"

### [CRÍTICO] Seção 2.1 - busca-evento-id
- [ADD] "🔴 OBRIGATÓRIO: Chame esta tool SEMPRE antes de `inscrever-evento`"

### [CRÍTICO] Seção 3 - Cenário 3
- [UPDATE] "ORDEM OBRIGATÓRIA" com 2 passos sequenciais
- [ADD] "NUNCA inverta esta ordem"
- [ADD] "NUNCA chame inscrever-evento sem o event_id"

### [CRÍTICO] Seção 3 - Cenário 4
- [UPDATE] PASSO 3 destacado como "⚠️ OBRIGATÓRIO"
- [ADD] "event_id (OBTIDO NO PASSO 3 - obrigatório)"

### [CRÍTICO] Seção 5.1 - Tabela de Decisão
- [UPDATE] Ação correta: "PRIMEIRO `busca-evento-id` → DEPOIS `inscrever-evento`"

### [CRÍTICO] Seção 5.3 - Sinais de FLUXO DE INSCRIÇÃO ATIVO
- [ADD] "PRIMEIRO: CHAME `busca-evento-id` (OBRIGATÓRIO para obter event_id)"
- [ADD] "DEPOIS: CHAME `inscrever-evento` (com event_id obtido)"
- [ADD] "NUNCA chame `inscrever-evento` sem PRIMEIRO obter o event_id"

### [CRÍTICO] Seção 6 - Fluxo Principal
- [UPDATE] Passo 6: "PRIMEIRO: busca-evento-id (obter event_id OBRIGATÓRIO)"
- [UPDATE] Passo 7: "DEPOIS: inscrever-evento (realizar inscrição com event_id)"
- [ADD] "❌ NUNCA inverta a ordem"
- [ADD] "❌ NUNCA chame `inscrever-evento` sem o event_id"

**Problema Corrigido:**
Agente estava chamando `inscrever-evento` diretamente sem PRIMEIRO obter o `event_id` via `busca-evento-id`, resultando em inscrição sem ID do evento.

**Exemplo do ERRO:**
```
Usuário: "pix"
Agente: [Chama inscrever-evento sem event_id] ❌ ERRADO
```

**CORRETO:**
```
Usuário: "pix"
Agente: [Chama busca-evento-id] → [Obtém event_id] → [Chama inscrever-evento] ✅ CORRETO
```

**Testes Necessários:**
- [ ] Usuário escolhe "pix" → PRIMEIRO busca-evento-id, DEPOIS inscrever-evento
- [ ] Verificar que event_id foi passado corretamente para inscrever-evento
- [ ] Ordem NUNCA invertida

---

## [1.3.4] - 2026-02-04 (Proteção Contra Dupla Chamada de Tools)

**Tipo:** FIX - Correção CRÍTICA de contexto
**Status:** 🟡 Testing
**Arquivo:** `v1.3.4-prompt-agente-principal-italo.md`

**Alterações:**

### [CRÍTICO] Seção 1.2 - REGRA BLOQUEANTE Contra Dupla Chamada
- [ADD] "ERRO CRÍTICO - DUPLA CHAMADA DE TOOLS" com exemplo real
- [ADD] Exemplo visual do ERRADO vs CORRETO
- [ADD] "🔴 REGRA BLOQUEANTE" com proibição explícita de múltiplas tools

**Exemplo do ERRO (que estava ocorrendo):**
```
Usuário: "pode incluir a anuidade"
Agente: "Perfeito! Qual a forma de pagamento?"
Usuário: "pix"
Agente: [Chama busca-eventos-disponiveis + inscrever-evento] ❌ ERRADO
```

**CORRETO:**
```
Usuário: "pix"
Agente: [Chama APENAS inscrever-evento] ✅ CORRETO
```

### [CRÍTICO] Seção 2.2 - inscrever-evento
- [ADD] "⚠️ APÓS USUÁRIO ESCOLHER FORMA DE PAGAMENTO:" com alerta de tool única
- [ADD] "NÃO chame DUAS tools simultaneamente"

### [CRÍTICO] Seção 2.3 - minhas-inscricoes
- [ADD] "⛔ NUNCA chame esta tool DURANTE fluxo de inscrição quando usuário escolher forma de pagamento."

### [CRÍTICO] Seção 3 - Cenário 3
- [UPDATE] Alerta reforçado: "CHAME APENAS `inscrever-evento`"
- [ADD] "NÃO chame DUAS tools simultaneamente"

### [CRÍTICO] Seção 5.3 - Sinais de FLUXO DE INSCRIÇÃO ATIVO
- [ADD] "Você acabou de perguntar 'Qual a forma de pagamento?'" como sinal de inscrição ativa
- [ADD] "❌ NUNCA chame DUAS tools simultaneamente"

### [CRÍTICO] Seção 6 - Fluxo Principal
- [ADD] "❌ NUNCA chame DUAS tools simultaneamente" (3x)

**Problema Corrigido:**
Quando usuário escolhia forma de pagamento ("pix", "boleto", "cartão") durante fluxo de inscrição, o agente chamava DUAS tools (`busca-eventos-disponiveis` + `inscrever-evento`), gerando mensagem sem contexto.

**Testes Necessários:**
- [ ] Usuário escolhe "pix" → deve chamar APENAS `inscrever-evento`
- [ ] Usuário escolhe "boleto" → deve chamar APENAS `inscrever-evento`
- [ ] Usuário escolhe "cartão" → deve chamar APENAS `inscrever-evento`
- [ ] NUNCA chamar `busca-eventos-disponiveis` junto com `inscrever-evento`

---

## [1.3.3] - 2026-02-04 (Clareza na Apresentação de Valores com Anuidade)

**Tipo:** FIX - Correção de apresentação de valores
**Status:** 🟡 Testing
**Arquivo:** `v1.3.3-prompt-agente-principal-italo.md`

**Alterações:**

### [ALTO] Template de Valores com Anuidade - Mostrar TOTAL Correto
- [FIX] Cenário 3 - Agora calcula e mostra o TOTAL (anuidade + curso)
- [ADD] Detalhamento: "(anuidade R$ X + curso R$ Y)" para transparência
- [UPDATE] Seção 7 - Adicionada regra de cálculo do total

**Antes (confuso):**
```
A) Incluir anuidade e pagar R$ 300 (com desconto de sócio)
B) Inscrição sem anuidade: R$ 500
```

**Depois (claro):**
```
A) Incluir anuidade e pagar R$ 500
   (anuidade R$ 200 + curso R$ 300)
   → Você fica sócio com anuidade em dia

B) Inscrição como não sócio: R$ 500
   → Apenas o curso, sem alterar anuidade
```

**Problema Corrigido:**
Usuário não entendia que ao incluir anuidade pagaria AMBOS (anuidade + curso), não apenas o valor do curso com desconto.

**Testes Necessários:**
- [ ] Usuário COM anuidade pendente → ver total calculado corretamente
- [ ] Mensagem mostra detalhamento "(anuidade R$ X + curso R$ Y)"

---

## [1.3.2] - 2026-02-04 (Comunicação e Exibição de Mensagens)

**Tipo:** FIX - Correções de comunicação e exibição
**Status:** 🟡 Testing
**Arquivo:** `v1.3.2-prompt-agente-principal-italo.md`

**Alterações:**

### [CRÍTICO] Seleção de Tools - Listas de Eventos
- [FIX] Regra explícita: para listas, chamar APENAS `busca-eventos-disponiveis`
- [ADD] Seção 2.1 - "REGRA CRÍTICA - LISTA DE EVENTOS" com gatilhos claros
- [ADD] Tabela de gatilhos que NUNCA devem chamar `busca-informacoes-evento`
- [FIX] Seção 5.2 atualizada com aviso "⚠️ APENAS ESTA" para listas

### [ALTO] Detalhes de Evento - Mais Humanos e Breves
- [REFACTOR] Cenário 2 - Template de resposta reduzido para 2-3 linhas
- [REFACTOR] Linguagem mais conversacional, menos corporativa
- [ADD] Regra: dar detalhes apenas se usuário perguntar
- [ADD] "NUNCA solte um bloco de texto completo não solicitado"

### [ALTO] Filtro de Intent - minhas-inscricoes
- [ADD] Tabela de filtros por tipo de solicitação na Seção 2.3
- [FIX] Inscritos → mostrar inscrições
- [FIX] Pagos → mostrar apenas inscrições pagas
- [FIX] Pendências → mostrar apenas pendentes
- [FIX] Recibos → mostrar apenas recibos
- [UPDATE] Cenário 5 renomeado para "Minhas Inscrições (COM FILTRO)"
- [UPDATE] Cenário 6 atualizado com instrução de filtro

**Problemas Corrigidos:**
1. Dupla chamada de tools (`busca-eventos-disponiveis` + `busca-informacoes-evento`) em listas de eventos
2. Respostas de detalhes muito longas, formais e tipo "documento"
3. Exibição de tudo (inscrições + recibos) sem filtro ao chamar `minhas-inscricoes`

**Testes Necessários:**
- [ ] "quais eventos" → deve chamar APENAS busca-eventos-disponiveis (nunca ambas)
- [ ] Detalhes de evento → resposta breve (2-3 linhas) e humana
- [ ] "minhas inscrições" → mostrar apenas inscrições
- [ ] "pendências" / "dívidas" → mostrar apenas pendentes
- [ ] "recibos" → mostrar apenas recibos
- [ ] "inscrições pagas" → mostrar apenas pagas

---

## [1.3.1] - 2025-02-02 (Lógica de Preços Baseada em payment_plan)

**Tipo:** FIX - Correção CRÍTICA de Banco de Dados
**Status:** 🟢 Deployed
**Arquivo:** N/A (apenas schema)

**Problema Identificado:**
O schema do banco tinha constraints que não permitiam a mesma evento (`id`) existir para múltiplos usuários (`person_id`). Como os eventos são PERSONALIZADOS por usuário (a API iTarget retorna dados diferentes por access token), o mesmo event_id pode e deve existir para diferentes person_ids.

**Erros que ocorriam:**
1. `duplicate key value violates unique constraint "events_itarget_api_id_key"` - evento 525 já existia
2. `foreign key constraint "subscriptions_itarget_api_activity_schedule_id_fkey"` - activity_schedule_id=754 não existe na tabela events

**Root Cause:**
- `events_itarget_api` tinha UNIQUE INDEX em `id` → impedindo mesmo evento para diferentes usuários
- `subscriptions_itarget_api` tinha FK para `events_itarget_api(id)` → eventos agora são personalizados, FK não funciona

**Alterações Aplicadas:**

### [CRÍTICO] Remoção de Unique Index em events
```sql
-- DROP UNIQUE INDEX que impedia duplicação de event_id
DROP INDEX events_itarget_api_id_key;
```

### [CRÍTICO] Remoção de Foreign Key em subscriptions
```sql
-- FK não funciona com eventos personalizados por usuário
ALTER TABLE subscriptions_itarget_api DROP CONSTRAINT subscriptions_itarget_api_activity_schedule_id_fkey;
```

**Schema Final Correto:**

| Tabela | Constraint | Campos |
|--------|-----------|--------|
| `events_itarget_api` | **PRIMARY KEY** (composite) | `(person_id, id)` |
| `events_itarget_api` | INDEX | `idx_events_category` |
| `events_itarget_api` | INDEX | `idx_events_person_id` |
| `subscriptions_itarget_api` | **PRIMARY KEY** | `id` |

**Comportamento Permitido:**
- ✅ Mesmo `event_id` (ex: 525) pode existir para `person_id=15142` E `person_id=15076`
- ✅ Cada `(person_id, event_id)` é único pela PK composta
- ✅ Subscriptions podem ter qualquer `activity_schedule_id` (sem FK)

**Problemas Corrigidos:**
1. Sync funcionava mas não inseria dados para múltiplos person_ids → **FIX**: Removido unique index
2. Upsert de subscriptions falhava com FK error → **FIX**: Removido FK constraint

**Testes Necessários:**
- [ ] Sync para person_id=15142 → deve inserir eventos
- [ ] Sync para person_id=15076 → deve inserir eventos (mesmo event_ids)
- [ ] Sync para person_id=15077 → deve inserir eventos (mesmo event_ids)
- [ ] Verificar que event_id=525 existe para MÚLTIPLOS person_ids

---

## [1.3.1] - 2025-02-02 (Lógica de Preços Baseada em payment_plan)

**Tipo:** FEATURE + FIX - Nova lógica de preços + correções de fluxo
**Status:** 🟡 Testing
**Arquivo:** `v1.3.1-prompt-agente-principal-italo.md`

**Mudanças:**

### [CRÍTICO] Nova Lógica de Preços (Baseada em payment_plan)
- [ADD] Campo `payment_plan` (JSONB) na tabela `events_itarget_api`
- [ADD] Leitura do objeto `paymentPlan` da API iTarget
- [ADD] Lógica baseada em `payment_plan.pendingMembershipFee`
- [FIX] Valores amount e associatedAmount agora corretamente extraídos de `paymentPlan.amount` e `paymentPlan.associatedAmount`

**Regras de Preços:**
- **COM pendência (`pendingMembershipFee` existe):** Mostrar AMBOS valores (amount + associatedAmount) + listar anuidades
- **SEM pendência (`pendingMembershipFee` vazio):** Mostrar APENAS associatedAmount (sócio em dia)

### [CRÍTICO] Novo Payload da tool `inscrever-evento`
```json
{
  "Evento": "título do Evento",
  "Forma_de_pagamento": "pix/boleto/cartao",
  "pagarcomanuidades": "sim/não",
  "eventId": 123
}
```

### [CRÍTICO] Nova tool `busca-id-evento`
- [ADD] Usada para listar todos eventos com IDs quando agente não lembrar
- [ADD] Compile na memória e monte o payload

### [CRÍTICO] Correção de Contexto (FIX)
- [FIX] Seção 1.2 - "REGRA CRÍTICA: CONTEXTO DA CONVERSA"
- [FIX] Tabela 5.1 - "CONTEXTO é tudo" - distinção INÍCIO vs FLUXO DE INSCRIÇÃO
- [FIX] Cenário 3 - Alerta "APÓS USUÁRIO ESCOLHER FORMA DE PAGAMENTO"
- [FIX] Quando usuário diz "pix"/"boleto"/"cartão" DURANTE inscrição → `inscrever-evento`
- [FIX] Quando usuário diz "pix"/"pagar" FORA de inscrição → `minhas-inscricoes`

### [ALTO] Atualização de Edge Functions
- [UPDATE] `itarget-full-sync` - adiciona campo `payment_plan` (JSONB)
- [FIX] Mapeamento correto dos campos da API iTarget

**Problemas Corrigidos:**
1. Valores incorretos sendo apresentados (amount=0) → **FIX**: Leitura correta do paymentPlan
2. Anuidade não sendo detectada → **FIX**: Verificação de pendingMembershipFee
3. Agente chamando `busca-eventos-disponiveis` após forma de pagamento → **FIX**: Alertas de contexto
4. Forma de pagamento não solicitada → **FIX**: Obrigatório Pix/Boleto/Cartão antes de inscrever

**Testes Necessários:**
- [ ] Usuário COM pendência de anuidade - deve ver ambos os valores
- [ ] Usuário SEM pendência - deve ver apenas valor de sócio
- [ ] Escolha de forma de pagamento → deve chamar `inscrever-evento` (não `busca-eventos-disponiveis`)
- [ ] Pagamento fora de contexto → deve chamar `minhas-inscricoes`

**Database Migration:**
```sql
ALTER TABLE events_itarget_api ADD COLUMN payment_plan jsonb;
```

---

## [1.3.0] - 2025-02-02 (Simplificação Estrutural)

**Tipo:** REFACTOR - Simplificação Major
**Status:** 🟢 Nova Estrutura
**Arquivo:** `v1.3.0-prompt-agente-principal-italo.md`

**Mudança de Arquitetura:**
Removido o complexo sistema de sub-agente (`informacoes_gerais_adm`) em favor de 5 tools diretos e claros.

**Novas Tools (5):**

| Tool | Função | Input |
|------|--------|-------|
| `busca-eventos-disponiveis` | Lista todos eventos formatados | telefone |
| `busca-evento-id` | Retorna APENAS ID+título (enxuto) | telefone + termo |
| `busca-informacoes-evento` | Detalhes completos + anuidades pendentes | telefone + event_id |
| `inscrever-evento` | Nova inscrição com opção de anuidade | telefone + event_id + anuidade |
| `minhas-inscricoes` | Lista inscrições + status + recibos | telefone |
| `cancela-inscricao` | Cancela inscrição específica | telefone + event_id |

**Principais Alterações:**

### [CRÍTICO] Nova Estrutura
- [REMOVE] Sub-agente `informacoes_gerais_adm` (muito complexo)
- [ADD] `busca-evento-id` - Retorna apenas ID+título para economizar contexto
- [ADD] `inscrever-evento` - Tool única de inscrição com parâmetro de anuidade
- [ADD] `minhas-inscricoes` - Substitui o sub-agente para consultas
- [ADD] `cancela-inscricao` - Tool dedicada para cancelamento

### [CRÍTICO] Fluxo de Inscrição Simplificado
```
1. minhas-inscricoes (verificar duplicidade)
     ↓
2. busca-informacoes-evento (dados + anuidades pendentes)
     ↓
3. Perguntar: incluir anuidade? (se houver pendência)
     ↓
4. busca-evento-id (obter event_id exato)
     ↓
5. inscrever-evento (realizar inscrição)
```

### [ALTO] Respostas Formatadas para WhatsApp
- Todas as tools já retornam formato WhatsApp
- `busca-eventos-disponiveis` retorna template pronto
- Remove necessidade de formatação pelo agente

**Benefícios:**
- ✅ Mais simples de entender e manter
- ✅ Menor uso de contexto (`busca-evento-id` é enxuto)
- ✅ Fluxo de inscrição mais previsível
- ✅ Respostas já formatadas para WhatsApp
- ✅ Sem confusão de sub-agentes

**Testes Necessários:**
- [ ] Listar eventos disponíveis
- [ ] Buscar detalhes de evento específico
- [ ] Verificar minhas inscrições
- [ ] Nova inscrição COM anuidade
- [ ] Nova inscrição SEM anuidade
- [ ] Cancelamento de inscrição
- [ ] Verificar link de pagamento

---

## [Próxima] - Versão Atual (Working)

*Alterações em desenvolvimento*

---

## [1.2.5] - 2025-01-30 (Proibição de Memória Reforçada)

**Tipo:** FIX - Correção Crítica de Confiança em Memória
**Status:** 🟡 Testing
**Arquivo:** `v1.2.5-prompt-agente-principal-italo.md`

**Problema Identificado:**
Agente confiava na memória da conversa em vez de consultar dados em tempo real.
Usuário perguntou "no que estou inscrito" e agente respondeu baseado no histórico, sem chamar a tool.

**Exemplo do problema:**
- Usuário acabou de pagar uma inscrição
- Agente responde baseado no que foi dito antes da conversa
- Dados desatualizados = erro

**Alterações Aplicadas:**

### [CRÍTICO] Seção 5.4 - Proibição de Memória
- [REESCREITA] Agora é CRÍTICA com destaque visual
- [ADD] "REGRA DE OURO: Dados mudam em tempo real"
- [ADD] Lista completa de gatilhos que exigem chamada de tool
- [ADD] Exemplo concreto de ERRADO vs CORRETO

**Regra explícita:**
```
USUÁRIO: "No que estou inscrito?"
ERRADO: "Você mencionou o curso de Direito..." (confiando na memória)
CORRETO: Chama `informacoes_gerais_adm` → repassa resultado atualizado
```

**Gatilhos que SEMPRE exigem chamada de tool:**
- "minhas inscrições", "no que estou inscrito", "em que cursos estou"
- "o que eu devo", "pendências", "anuidades"
- "já paguei?", "qual o status?", "está confirmado?"

**Testes Necessários:**
- [ ] Usuário pergunta "minhas inscrições" → DEVE chamar `informacoes_gerais_adm`
- [ ] Usuário acabou de pagar → deve refletir status atualizado
- [ ] Usuário pergunta mesma coisa duas vezes → deve chamar tool as duas vezes
- [ ] Contexto longo com muitas mensagens → nunca confiar na memória

---

## [1.2.4] - 2025-01-30 (Correção do Workflow - toolDescription)

**Tipo:** FIX - Correção CRÍTICA do Workflow n8n
**Status:** 🔴 Draft - Requer alteração no workflow JSON
**Arquivo:** `00. ATENDIMENTO _ ITARGET _ AGENTE GPT.json`

**Problema Identificado:**
A `toolDescription` da tool `informacoes_gerais_adm` NÃO menciona gatilhos de cancelamento.
O agente principal não sabe que deve chamar o sub-agente quando usuário pede para cancelar.

**toolDescription ATUAL (incorreta):**
```
Use esta ferramenta quando o usuário perguntar sobre "minhas inscrições", "eventos que estou inscrito",
"PASSADAS", "MINHAS PENDENCIAS" "financeiro", "anuidades", "o que eu tenho comprado" ou "recibos".
```

**PROBLEMAS:**
1. NÃO menciona "cancelar", "sair", "desistir", "cancelamento"
2. Tem typo: "PASSADAS" em vez de "PENDÊNCIAS"
3. Apenas descreve "consulta", mas a tool TAMBÉM executa ações (cancelamento, pagamento)

**toolDescription CORRIGIDA:**
```
Use esta ferramenta quando o usuário perguntar sobre:
• "minhas inscrições", "eventos que estou inscrito", "em que cursos estou"
• "PENDÊNCIAS", "MINHAS PENDENCIAS", "o que eu devo", "financeiro"
• "anuidades", "o que eu tenho comprado"
• "recibos", "comprovante", "2ª via"
• "CANCELAR", "SAIR", "DESISTIR", "cancelamento", "sair do curso"

Esta ferramenta consulta o painel administrativo e EXECUTA AÇÕES:
1. Lista inscrições e anuidades com status
2. Gera links de pagamento para dívidas existentes
3. CANCELA inscrições
4. Emite recibos
```

**Onde alterar:**
- Node: `informacoes_gerais_adm` (Agent Tool)
- Campo: `toolDescription`
- Localização: Workflow `00. ATENDIMENTO _ ITARGET _ AGENTE GPT.json`

**Testes Necessários:**
- [ ] Usuário diz "quero cancelar" → deve chamar `informacoes_gerais_adm`
- [ ] Usuário diz "sair do curso" → deve chamar `informacoes_gerais_adm`
- [ ] Usuário diz "desistir" → deve chamar `informacoes_gerais_adm`

---

## [1.2.3] - 2025-01-30 (Protocolo de Anti-Alucinação)

**Tipo:** FIX - Correção Crítica de Alucinação
**Status:** 🟡 Testing
**Arquivo:** `v1.2.3-prompt-agente-principal-italo.md`

**Problemas Identificados:**
- Agente disse "cancelamento realizado" SEM chamar a tool (alucinação)
- Agente não chamou `informacoes_gerais_adm` → `cancelation`
- Agente confirmou ações sem executar tools

**Alterações Aplicadas:**

### [CRÍTICO] Protocolo de Anti-Alucinação
- [ADD] Seção 5.2 - "Protocolo de Anti-Alucinação" com regras explícitas
- [ADD] Tabela de ações que NUNCA podem ser confirmadas sem executar tool
- [FIX] Cenário 8 reescrito com fluxo OBRIGATÓRIO para cancelamento

### [ALTO] Cenário 8 - Cancelamento
**Antes:** Apenas mencionava `informacoes_gerais_adm` na tabela

**Depois:** Fluxo obrigatório com 3 passos:
1. CHAME `informacoes_gerais_adm`
2. AGUARDE o resultado
3. REPASSE a resposta

**Regras explícitas:**
- NUNCA diga "cancelamento realizado" sem chamar a tool
- NUNCA confirme qualquer ação sem receber resposta da tool
- NUNCA invente resultados

### [MÉDIO] MODO PASS-THROUGH
- [UPDATE] Seção 4.4 agora inclui TODAS as respostas do `informacoes_gerais_adm`
- [FIX] Antes só mencionava `my-subscriptions`, agora é o sub-agent completo

**Testes Necessários:**
- [ ] Cancelamento de inscrição - deve chamar `informacoes_gerais_adm`
- [ ] Verificar que NÃO alucina resultado sem tool
- [ ] Pagamento de dívida - deve chamar `informacoes_gerais_adm`
- [ ] Recibo - deve chamar `informacoes_gerais_adm`

---

## [1.2.2] - 2025-01-30 (Sub-Agent Financeiro Corrigido)

**Tipo:** FIX - Correção Crítica de Sub-Agent
**Status:** 🟡 Testing
**Arquivo:** `v1.2.2-prompt-agente-principal-italo.md`

**Problema Identificado:**
- Sub-agent `informacoes_gerais_adm` não sabia formatar o parâmetro para `pagar-anuidade-ou-evento`
- Erro: "Received tool input did not match expected schema"

**Análise do problema:**
A tool `pagar-anuidade-ou-evento` usa query parameters com formato:
```
?accountReceiveIds[]=123&accountReceiveIds[]=456
```
O sub-agent precisa extrair `accountReceiveId` (número) do my-subscriptions e enviar no formato correto.

**Alterações Aplicadas:**

### [CRÍTICO] Prompt Principal v1.2.2
- [FIX] Adicionada seção completa sobre como funciona `informacoes_gerais_adm` e suas sub-tools
- [FIX] Especificado formato do parâmetro: `accountReceiveIds[]` (com colchetes)
- [FIX] Clarificado: extrair `accountReceiveId` (número) do my-subscriptions
- [ADD] Cenário 7: Pagar dívida existente (fluxo completo)
- [ADD] Tabela de decisão atualizada com "quero pagar [item específico]"

### [NOVO] Sub-Agent Financeiro v2.0
- [CREATE] `sub-agents/prompt-subagent-financeiro-v2.0.md`
- [FIX] Instruções explícitas sobre formato `accountReceiveIds[]=37947`
- [FIX] Exemplo completo do fluxo de pagamento
- [FIX] Tabela de campos do my-subscriptions com tipos e exemplos
- [ADD] Seção de erros comuns e como evitar

**Formato do Parâmetro (CORRETO):**
```
accountReceiveIds[]=37947           (um item)
accountReceiveIds[]=37947&accountReceiveIds[]=37948  (múltiplos)
```

**Testes Necessários:**
- [ ] Pagamento de item único - `accountReceiveIds[]=37947`
- [ ] Pagamento de múltiplos itens
- [ ] Cancelamento de inscrição
- [ ] Emissão de recibos
- [ ] Listagem "minhas inscrições"

---

## [1.2.1] - 2025-01-30 (Correção de Lógica de Negócio)

**Tipo:** FIX - Correção Crítica de Fluxo
**Status:** 🟡 Testing
**Arquivo:** `v1.2.1-prompt-agente-principal-italo.md`

**Problemas Identificados:**
- Agente não sabia como verificar se usuário já estava inscrito
- `busca_informacoes_eventos` descrita incorretamente (busca pendências, não status)
- Seção 4.3 mostrava "sócio/não sócio" mesmo sem pendências
- `gera_inscricao_com_pagamento` dizia incluir anuidades automaticamente

**Alterações Aplicadas:**

### [CRÍTICO] Fluxo de Decisão
- [FIX] Adicionado PASSO 1 OBRIGATÓRIO: `informacoes_gerais_adm` ANTES de nova inscrição
- [FIX] Seção 1.3 reescrita com fluxo completo de verificação de status
- [FIX] Adicionada tabela de decisão (Módulo 6) com ordem de chamada de tools

### [CRÍTICO] Descrições de Tools
- [FIX] `busca_informacoes_eventos`: Corrigido para "busca PENDÊNCIAS de anuidade"
- [FIX] `busca_informacoes_eventos`: Adicionado "retorna vazio se não tiver pendência"
- [FIX] `informacoes_gerais_adm`: Adicionada tabela com 5 sub-funções e gatilhos específicos
- [FIX] `gera_inscricao_com_pagamento`: Removido "inclui automaticamente"
- [FIX] `gera_inscricao_com_pagamento`: Adicionado parâmetro `pagarcomanuidades` (true/false)

### [CRÍTICO] Seção 4.3 - Valores
- [REFACTOR] **REESCRITA COMPLETA** com duas regras distintas:
  - **REGRA A (sem pendência):** Mostra APENAS valor do evento (NÃO cita "sócio/não sócio")
  - **REGRA B (com pendência):** Mostra dois valores + opção de incluir pendências

### [ALTO] Cenários
- [FIX] Cenário 1 atualizado com fluxo de verificação
- [FIX] Adicionado Cenário 6: "Minhas Inscrições" → my-subscriptions
- [FIX] Gatilhos atualizados com "minhas inscrições", "estou inscrito"

**Testes Necessários:**
- [ ] Usuário SEM pendência - deve ver apenas valor do evento
- [ ] Usuário COM pendência - deve ver dois valores
- [ ] Tentativa de inscrição duplicada - deve oferecer link existente
- [ ] "Minhas inscrições" - deve chamar my-subscriptions
- [ ] Fluxo completo: verificação → inscrição → pagamento

---

## [1.2.0] - 2025-01-30 (Refatoração Completa)

**Tipo:** REFACTOR - Refatoração Major
**Status:** 🟡 Testing
**Arquivo:** `v1.2.0-prompt-agente-principal-italo.md`

**Alterações Aplicadas (19 issues corrigidas):**

### [CRÍTICO] Tools
- [FIX] Removida tool obsoleta `lista_inscricoes`
- [FIX] Adicionada tool `busca_id_evento` com descrição completa
- [REFACTOR] Renomeada `gera_pagamento` → `gera_inscricao_com_pagamento` (global)
- [FIX] Adicionada descrição da função de incluir anuidades pendentes
- [FIX] Removida duplicação das seções 4.1/4.2 (linhas 176-182)

### [ALTO] Heavy Negation Bias
- [REFACTOR] Reescrita seção 1.2 CASO B ("PROIBIDO" → ação positiva)
- [REFACTOR] Reescrita "TRAVA DE DUPLICIDADE" → "VERIFICAÇÃO PRÉVIA"
- [REFACTOR] Reescrita seção 4.0 ("Proibição" → "Resposta Imediata")
- [REFACTOR] Reescrita seção 4.2 (framing positivo para conteúdo)
- [REFACTOR] Reescrita seção 5.1 ("JAMAIS INVENTE" → protocolo positivo)
- [REFACTOR] Reescrita seção 4.4 my-subscriptions (framing positivo)

### [ALTO] Clarificações
- [FIX] Adicionado fallback `busca_informacoes_eventos` → `busca_eventos_disponiveis`
- [FIX] Clarificado que `informacoes_gerais_adm` NÃO serve para preços novos
- [FIX] Adicionada relação colaborativa entre tools de busca

### [MÉDIO] Novas Tools
- [FEATURE] Adicionada tool `Think` com descrição completa
- [FEATURE] Adicionada tool `Calculator` com descrição completa

### [MÉDIO] Typos e Linguagem
- [FIX] Corrigido `lista_incricoes` → `lista_inscricoes`
- [FIX] Corrigido `especfifico` → `específico`
- [FIX] Corrigido `ounao` → `ou não`
- [FIX] Corrigido `pendenciasse houver` → `pendências, se houver`
- [FIX] Removido `"somente e exclusivamente"` → `exclusivamente`

### Estrutura
- [REFACTOR] Reorganizado em 5 módulos claros
- [DOC] Adicionada tabela de alterações no final do prompt
- [DOC] Adicionados gatilhos e exemplos de uso para cada tool

**Testes Necessários:**
- [ ] Cenário: Novo usuário explorando eventos
- [ ] Cenário: Usuário com inscrição pendente
- [ ] Cenário: Usuário com anuidades pendentes
- [ ] Cenário: Cancelamento de inscrição
- [ ] Cenário: Multi-turn conversa

---

## [1.1.0] - 2025-01-30 (Avaliação Corrigida)

**Tipo:** DOC - Documentação
**Status:** 🟢 Completo

**Alterações:**
- [DOC] Criada avaliação v2.0 corrigida em `Evals-italo/avaliacao-v2-corrigida.md`
- [FIX] Corrigido entendimento sobre `lista_inscricoes` (será removida)
- [FIX] Corrigido entendimento sobre `busca_id_evento` (existe, não conectada)
- [FIX] Corrigido entendimento sobre memória Redis vs Postgres (arquitetura correta)
- [DOC] Mapeados 19 issues reais (não 25 como avaliação inicial)

**Principais Descobertas:**
- `gera_pagamento` deve ser renomeada para `gera_inscricao_com_pagamento`
- Heavy Negation Bias: 15+ ocorrências de "PROIBIDO" devem ser reescritas
- Seções 4.1/4.2 estão duplicadas (linhas 176-182)
- Tools `Think` e `Calculator` não estão descritas no prompt

**Arquivo:** `Evals-italo/avaliacao-v2-corrigida.md`

---

## [1.0.0] - 2025-01-30

**Status:** Versão Inicial (Baseline)

**Descrição:** Copia do prompt original para início do versionamento.

**Problemas Identificados:**
- 25+ issues encontradas na avaliação inicial
- 7 críticos, 7 altos, 8 médios, 3 baixos

**Arquivo:** `v1.0.0-prompt-agente-principal-italo.md`

**Principais Issues a Corrigir:**
1. Tool name mismatch (`Busca_informacoes` vs `busca_eventos_disponiveis`)
2. Missing tool schemas (`jsonSchemaExample: ""`)
3. Disconnected `busca_id_evento` tool
4. Ambiguous tool selection logic
5. Heavy negation bias (15+ "PROIBIDO")
6. Duplicate sections
7. Typos in critical logic

---

## Legenda de Status

- 🟢 **Stable:** Versão estável em produção
- 🟡 **Testing:** Em testes
- 🔴 **Draft:** Em desenvolvimento
- ⚫ **Deprecated:** Não usar mais

## Legenda de Tipos de Alteração

- **CRÍTICO:** Bug que quebra funcionalidade
- **ALTO:** Problema significativo mas não bloqueia
- **MÉDIO:** Melhoria ou problema menor
- **BAIXO:** Ajuste fino ou documentação
- **REFATOR:** Restruturação sem mudança de comportamento

---

**Regra:** Sempre mantenha a versão anterior. Nunca sobrescreva uma versão existente.
