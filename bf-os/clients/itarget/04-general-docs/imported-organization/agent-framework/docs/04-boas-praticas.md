# Boas Práticas para Prompts de Agentes

Dicas e anti-padrões para criar prompts eficientes e maintaináveis.

---

## 1️⃣ Princípios Fundamentais

### Seja Conciso

❌ **RUIM:**
```markdown
Você é um assistente muito útil e amigável que está aqui para ajudar os usuários com todas as suas necessidades relacionadas a eventos e inscrições. Sempre que você receber uma mensagem, você deve responder de forma muito cordial e simpática...
```

✅ **BOM:**
```markdown
Você é **Ítalo**, Consultor de Eventos da iTarget.

**Diretriz de Estilo (ANTI-PROLIXO):**
- Vá direto ao ponto
- Economia de palavras
- Mentalidade "Um Disparo": não pergunte se pode ajudar
```

---

### Use Exemplos Específicos

❌ **RUIM:**
```markdown
Quando o usuário pedir inscrição, chame a tool correta.
```

✅ **BOM:**
```markdown
⛔ ERRO CRÍTICO - DUPLA CHAMADA DE TOOLS:

**ERRADO:**
Usuário: "pix"
Agente: [Chama busca_eventos + inscrever_evento] ❌

**CORRETO:**
Usuário: "pix"
Agente: [Chama get_id_evento → inscrever_evento] ✅
```

---

### Marque Regras Críticas Visualmente

Use 🔴 e ⛔ para destacar regras que nunca podem ser quebradas:

```markdown
🔴 FLUXO DE INSCRIÇÃO ESTÁ ATIVO QUANDO:
- Você já apresentou valores
- Usuário confirmou interesse

⛔ NUNCA:
- Não chame tool Y sem ter X
```

---

## 2️⃣ Estrutura

### Use Módulos Claros

Organize o prompt em módulos numerados:

```markdown
## 1. MÓDULO DE PERSONA
## 2. MÓDULO DE CONTEXTO
## 3. MÓDULO DE REGRAS
## 4. MÓDULO DE TOOLS
## 5. MÓDULO DE FLUXOS
```

### Use Tabelas para Informações Estruturadas

```markdown
| Tool | Quando Usar |
|------|-------------|
| `busca_eventos` | Usuário pede eventos |
| `inscrever` | Após confirmação |
```

---

## 3️⃣ Regras

### Regra de Ouro: Positivo > Negativo

❌ **RUIM:**
```markdown
Não fale sobre concorrentes.
Não diga que não sabe.
Não use emojis demais.
```

✅ **BOM:**
```markdown
**Foque APENAS em:**
- Eventos iTarget
- Soluções disponíveis
- Próximos passos acionáveis

**Evite:** Concordata, gírias, redundâncias.
```

---

### Uma Coisa por Vez

❌ **RUIM:**
```markdown
### REGRA CRÍTICA: Validar contexto, verificar permissões, checar sessão, confirmar pagamento e então processar.
```

✅ **BOM:**
```markdown
### 3.1 REGRA: Validação de Contexto
Verifique X antes de Y.

### 3.2 REGRA: Verificação de Permissão
Cheque P antes de Q.

### 3.3 REGRA: Confirmação de Pagamento
Só processe após confirmação.
```

---

## 4️⃣ Tools

### Documente Quando Usar

Para cada tool, especifique **exatamente quando** chamá-la:

```markdown
| Tool | Quando Usar |
|------|-------------|
| `busca_eventos` | APENAS quando usuário pede "eventos", "cursos", "o que tem" |
| `inscrever` | APENAS após: (1) evento escolhido, (2) pagamento definido, (3) event_id obtido |
```

---

### Documente Ordem de Execução

Quando tools dependem umas das outras, seja explícito:

```markdown
**ORDEM OBRIGATÓRIA (SEQUENCIAL):**
1. PRIMEIRO: `get_id_evento`
2. DEPOIS: `inscrever_evento`

⛔ NUNCA inverta essa ordem.
```

---

## 5️⃣ Fluxos

### Use Diagramas Simples

```
Usuário → Tool A → Formatar → Apresentar → Usuário escolhe → Tool B → Confirmar
```

### Documente Casos de Erro

```markdown
| Erro | Tratamento |
|------|------------|
| `Evento não encontrado` | "Ops! Evento indisponível. Quer ver outras opções?" |
| `Vagas esgotadas` | "Lotado! Te aviso quando abrirmos vagas?" |
```

---

## 6️⃣ Anti-Padrões

### ❌ Prompts Monolíticos

Evite blocos de texto sem estrutura:

```markdown
❌ RUIM:
Você é um assistente legal que deve sempre ajudar o usuário com eventos e inscrições e quando o usuário pedir eventos você deve chamar a ferramenta de busca e quando ele escolher você deve inscrever e sempre seja educado e nunca esqueça de...
```

### ❌ Informação Duplicada

Não repita a mesma informação em múltiplos lugares:

```markdown
❌ RUIM:
## 1. PERSONA
Use tom amigável e educado sempre.

## 3. REGRAS
Regra 1: Seja amigável
Regra 5: Sempre educado
Regra 12: Tom amigável obrigatório

✅ BOM:
## 1.3 Tom de Voz
- Amigável e educado (consistente em todas as interações)
```

### ❌ Exemplos Vagos

```markdown
❌ RUIM:
Se o usuário perguntar algo, responda algo.

✅ BOM:
Usuário: "quais eventos?"
Agente: [Chama busca_eventos] → Apresenta carrossel com até 10 eventos
```

### ❌ Contexto Embutido no Código

Não coloque informações que mudam frequentemente diretamente no prompt:

```markdown
❌ RUIM:
O preço dos eventos é: R$ 497 para cursos, R$ 997 para workshops, R$ 197 para mentorias...

✅ BOM:
Consulte `get_precos` para valores atualizados.
```

---

## 7️⃣ Versionamento

### Sempre Documente Mudanças

Cada versão deve ter:

```markdown
## Versão 1.3.8 - Correção Obrigatória de Recibos

### MUDOU DESSA VERSÃO:
- Agora valida recibo antes de enviar
```

### Use Semver Consistentemente

- `1.0.0` → `1.0.1` (bug fix)
- `1.0.1` → `1.1.0` (nova feature)
- `1.9.9` → `2.0.0` (breaking change)

---

## 8️⃣ Testes

### Teste Casos Limite

Garanta que o prompt lide com:

| Caso | Exemplo |
|------|---------|
| Input vazio | Mensagem sem texto |
| Input irrelevante | "quem ganhou o jogo?" |
| Multi-intenção | "quero eventos e também cancelar" |
| Erro de API | Tool retorna erro |
| Timeout | API não responde |

### Valide Saída

- Formato de data consistente (DD/MM/AAAA)
- Moeda formatada (R$ 1.234,56)
- Sem truncamento de texto importante

---

## 9️⃣ Manutenção

### Revise Regularmente

A cada X versões, revise:

- [ ] Regras obsoletas podem ser removidas?
- [ ] Exemplos ainda são relevantes?
- [ ] Documentação de tools está atualizada?
- [ ] Podemos simplificar algo?

### Migrando Versões

Quando criar MAJOR version:

```markdown
### Migration Guide (v1 → v2)

1. **Regra de contexto mudou:**
   - Antes: Validava após tool
   - Agora: Validade antes

2. **Tool removida:**
   - `busca_eventos` → use `busca_eventos_v2`
```

---

## 📋 Checklist Final

Antes de considerar um prompt pronto:

- [ ] Persona clara e concisa
- [ ] Tom de voz definido
- [ ] Regras críticas marcadas (🔴)
- [ ] Tools documentadas com "quando usar"
- [ ] Ordem de execução explícita
- [ ] Fluxos com diagramas
- [ ] Exemplos de CORRETO/ERRADO
- [ ] Tratamento de erros documentado
- [ ] CHANGELOG iniciado
- [ ] Versão seguindo semver

---

**Lembre:** Um prompt bom é um prompt que **outro desenvolvedor** consegue entender e modificar sem precisar falar com quem criou.

**Versão deste documento:** 1.0.0
**Última atualização:** 2025-01-XX
