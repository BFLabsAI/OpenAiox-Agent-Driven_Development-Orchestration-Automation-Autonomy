# Guidelines de Versionamento - Prompts iTarget

## Estrutura

```
versions/
├── README.md                    (este arquivo)
├── CHANGELOG.md                 (histórico de alterações)
├── v1.0.0-prompt-agente-principal-italo.md
├── v1.0.1-prompt-agente-principal-italo.md
└── ...
```

## Regras de Versionamento

### 1. Formato de Versão
- **Semver:** `MAJOR.MINOR.PATCH`
  - **MAJOR:** Mudanças que quebram compatibilidade
  - **MINOR:** Novas funcionalidades ou melhorias significativas
  - **PATCH:** Correções de bugs ou ajustes pequenos

### 2. Quando Criar Nova Versão
- **SEMPRE** antes de modificar o prompt principal
- Após cada conjunto significativo de alterações
- Testes revelaram bugs que precisam de correção

### 3. Fluxo de Trabalho

```
1. Identificar necessidade de alteração
2. Criar nova versão (ex: v1.0.1)
3. Fazer alterações na nova versão
4. Atualizar CHANGELOG.md
5. Testar
6. Se aprovado, copiar para prompt principal
7. Commitar no git (se aplicável)
```

### 4. Naming Convention

```
v{VERSÃO}-prompt-agente-principal-italo.md

Exemplos:
v1.0.0-prompt-agente-principal-italo.md
v1.0.1-prompt-agente-principal-italo.md
v1.1.0-prompt-agente-principal-italo.md
v2.0.0-prompt-agente-principal-italo.md
```

### 5. Formato de Alteração no CHANGELOG

```markdown
## [1.0.1] - 2025-01-30

**Tipo:** PATCH
**Status:** 🟡 Testing

**Alterações:**
- [FIX] Corrigido tool name mismatch
- [FIX] Adicionado schema para busca_eventos_disponiveis
- [REFACTOR] Removida duplicação de seção my-subscriptions

**Testes:**
- ✅ Tool calling correto
- ⏳ Aguardando validação de produção
```

### 6. Tipos de Alteração (Tags)

| Tag | Descrição |
|-----|-----------|
| `[CRÍTICO]` | Bug que quebra funcionalidade principal |
| `[ALTO]` | Problema significativo |
| `[MÉDIO]` | Melhoria ou problema menor |
| `[BAIXO]` | Ajuste fino |
| `[FEATURE]` | Nova funcionalidade |
| `[REFACTOR]` | Restruturação sem mudança de comportamento |
| `[FIX]` | Correção de bug |
| `[DOC]` | Apenas documentação |

### 7. Regras de Idioma

- **SEMPRE** escrever prompts e comentários em PORTUGUÊS
- Documentation (este arquivo) pode ser bilíngue
- CHANGELOG em PORTUGUÊS

### 8. Backup e Git

- Cada versão deve ser commitada no git
- Usar mensagens de commit padronizadas:
  ```
  feat(prompts): v1.0.1 - corrigido tool selection logic

  - Corrigido mismatch entre prompt e workflow
  - Adicionado schema para tool busca_eventos_disponiveis
  ```
