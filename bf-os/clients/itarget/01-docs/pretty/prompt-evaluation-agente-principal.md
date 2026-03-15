# Prompt Evaluation: Ítalo - Agente Principal iTarget

**Analysis Date:** 2025-01-30
**Status:** CRITICAL ISSUES FOUND

---

## Quick Summary

Your WhatsApp agent has **25+ identified issues** causing inconsistent tool calling and wrong data usage. The problems span workflow configuration, prompt engineering, and tool schema definitions.

**Severity: 8/10** - Not recommended for production without fixes.

---

## 🔴 Critical Issues (Fix Immediately)

### 1. Tool Name Mismatch
- **Prompt references:** `Busca_informacoes` tool
- **Workflow has:** `busca_eventos_disponiveis` (different name)
- **Impact:** Agent cannot find the tool at startup

### 2. Missing Tool Schemas
- `busca_eventos_disponiveis`: `jsonSchemaExample: ""`
- `lista_incricoes`: `jsonSchemaExample: ""`
- **Impact:** AI hallucinates parameter values

### 3. Disconnected `busca_id_evento` Tool
- This postgresTool exists but is NOT connected to agente2
- **Impact:** Agent cannot get UUID for `gera_pagamento`

### 4. Ambiguous Tool Selection
```
User: "Quanto custa o curso X?"
Could call: busca_informacoes_eventos OR informacoes_gerais_adm
```
No clear decision tree.

---

## 🟠 High Priority Issues

### 5. Heavy Negation Bias
- 15+ instances of "PROIBIDO", "NÃO", "JAMAIS"
- LLMs struggle with negations
- **Fix:** Use positive framing

### 6. Duplicate Sections
- Lines 121-127 AND 176-179: Same "my-subscriptions" rule
- Creates priority confusion

### 7. Typos in Critical Logic
```
"se tem ounao anuidade" → unintelligible
"pendenciasse houver pendência" → unintelligible
```

### 8. Missing Pattern Examples
- Defines 4 user intention types but no keyword patterns
- AI must guess which category a message belongs to

### 9. `gera_pagamento` Schema Mismatch
- Prompt says: "Evento, Forma_de_pagamento, eventId, paymentPlan"
- Schema has: "pagarcomanuidades" (not mentioned in prompt)

---

## 🟡 Medium Priority Issues

### 10. Memory Architecture Fragmentation
- Uses BOTH Redis and Postgres
- Complex comparison logic (`Compara Get Memory`)
- Code node joins arrays losing message boundaries

### 11. Undefined Terms
- "Impressão Cega" referenced but never defined

### 12. Edge Cases Not Handled
- Empty event list
- Event not found
- Payment failure
- User changes mind mid-flow

### 13. Inconsistent Section Numbering
- Two "4.1" sections

---

## Specific Bug Examples

### Bug #1: Cannot Generate Payment
```
User: "Quero me inscrever no curso de Direito"

Expected Flow:
1. busca_eventos_disponiveis (gets all events)
2. ?? No tool to get eventId from event name ??
3. gera_pagamento needs UUID but doesn't have it

Result: Agent hallucinates UUID or fails
```

**Root Cause:** `busca_id_evento` tool exists but isn't connected to the agent.

### Bug #2: Memory Corruption
```
Redis stores: ["image description", "text message"]
Code1 joins: "image description text message"

Agent loses message boundaries
```

---

## n8n Best Practice Violations

| Issue | Current | Should Be |
|-------|---------|-----------|
| Tool descriptions | Vague | "Call this tool to [action]. Input: [format]. Result: [outcome]." |
| maxIterations | Unknown | 15-20 for multi-tool |
| returnIntermediateSteps | Unknown | Enable for debugging |
| maxTokensFromMemory | Unknown | Set to 4000 |

---

## Recommended Action Plan

### Phase 1: Critical Fixes (1-2 days)
1. Rename tool OR update prompt reference
2. Connect `busca_id_evento` to agente2
3. Add proper JSON schemas to all tools
4. Fix `gera_pagamento` parameter definitions

### Phase 2: Prompt Rewrite (2-3 days)
1. Remove all negations ("PROIBIDO" → positive alternatives)
2. Add decision tree with pattern examples
3. Remove duplicate sections
4. Define all technical terms
5. Add edge case handling

### Phase 3: Architecture (3-5 days)
1. Simplify memory (use only Postgres)
2. Remove comparison logic
3. Add proper error handling
4. Configure agent options correctly

---

## Test Scenarios

Before and after fixes, test:

1. `"Quais eventos vocês têm?"` → Should call busca_eventos_disponiveis
2. `"Quero me inscrever no curso de Direito"` → Should get eventId, then offer payment
3. `"Quanto custa?"` → Should show pricing (not create payment yet)
4. `"Quero pagar"` → Should check existing status first
5. `"Preciso do recibo"` → Should call informacoes_gerais_adm

---

## Full Detailed Report

See: `/Users/brunofalcao/.claude/plans/logical-baking-sifakis.md`

---

*Generated using n8n MCP tools and Senior Prompt Engineer skill*
