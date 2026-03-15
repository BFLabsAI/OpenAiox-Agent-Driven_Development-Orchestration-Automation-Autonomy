# Versionamento de Prompts

Como versionar prompts de agentes usando versionamento semântico.

---

## 📦 Versionamento Semântico

Seguimos [Semantic Versioning](https://semver.org/):

```
MAJOR.MINOR.PATCH
```

| Tipo | Formato | Quando Usar | Exemplo |
|------|---------|-------------|---------|
| **MAJOR** | X.0.0 | Mudanças quebrando compatibilidade | `2.0.0` |
| **MINOR** | 0.X.0 | Novas funcionalidades (backwards compatible) | `1.1.0` |
| **PATCH** | 0.0.X | Correções de bugs (backwards compatible) | `1.0.1` |

---

## 1️⃣ MAJOR - Mudanças Quebrando

Use quando **remove ou altera** comportamento existente de forma não compatível.

### Exemplos de MAJOR:

| De | Para | Motivo |
|-----|------|--------|
| `1.3.8` | `2.0.0` | Removeu tool `busca_eventos_antiga` |
| `1.5.0` | `2.0.0` | Mudou estrutura do módulo de persona |
| `2.0.0` | `3.0.0` | Regra crítica agora funciona ao contrário |

### No arquivo:

```markdown
# SYSTEM PROMPT: ÍTALO - CONCIERGE DE EVENTOS iTarget
## Versão 2.0.0 - Reestruturação Completa

### BREAKING CHANGES:
- `busca_eventos` foi removido → use `busca_eventos_v2`
- Regra de contexto mudou: agora valida X antes de Y
```

### No CHANGELOG:

```markdown
## [2.0.0] - 2025-01-15

### Breaking Changes
- Removido tool `busca_eventos` (use `busca_eventos_v2`)
- Alterada ordem de execução do fluxo de inscrição
- Módulo de Persona reestruturado

### Added
- Novo tool `busca_eventos_v2` com filtros avançados
```

---

## 2️⃣ MINOR - Novas Funcionalidades

Use quando **adiciona** funcionalidades **sem quebrar** o que já existe.

### Exemplos de MINOR:

| De | Para | Motivo |
|-----|------|--------|
| `1.0.0` | `1.1.0` | Adicionou tool `minhas_inscricoes` |
| `1.1.0` | `1.2.0` | Adicionou fluxo de cancelamento |
| `1.2.0` | `1.3.0` | Adicionou suporte a anuidade |

### No arquivo:

```markdown
# SYSTEM PROMPT: ÍTALO - CONCIERGE DE EVENTOS iTarget
## Versão 1.3.0 - Suporte a Anuidade

### NOVO:
- Fluxo de inscrição com anuidade
- Validação de anuidade pendente
```

### No CHANGELOG:

```markdown
## [1.3.0] - 2025-01-10

### Added
- Fluxo de inscrição com anuidade
- Pergunta sobre anuidade quando detectada pendência
- Nova regra: `REGRA_ANUIDADE`

### Changed
- Atualizado fluxo principal para considerar anuidade
```

---

## 3️⃣ PATCH - Correções

Use quando **corrige bugs** sem mudar comportamento esperado.

### Exemplos de PATCH:

| De | Para | Motivo |
|-----|------|--------|
| `1.0.0` | `1.0.1` | Corrigido erro de formatação de data |
| `1.0.1` | `1.0.2` | Corrigido tool não sendo chamado |
| `1.3.8` | `1.3.9` | Corrigido crash quando sem imagem |

### No arquivo:

```markdown
# SYSTEM PROMPT: ÍTALO - CONCIERGE DE EVENTOS iTarget
## Versão 1.0.1 - Correção de Formatação

### CORRIGIDO:
- Formato de data agora usa DD/MM/AAAA consistently
```

### No CHANGELOG:

```markdown
## [1.0.1] - 2025-01-05

### Fixed
- Corrigida formatação de data em todas as mensagens
- Corrigido tool `inscrever_evento` não sendo chamado em caso X
```

---

## 📝 Estrutura do CHANGELOG

```markdown
# Changelog

All notable changes to the [NOME DO AGENTE] will be documented in this file.

## [Unreleased]

### Changed
- [Mudanças em andamento]

### Added
- [Novas funcionalidades em andamento]

---

## [2.0.0] - 2025-01-15

### Breaking Changes
- [Mudanças quebrando]

### Added
- [Novas funcionalidades]

### Changed
- [Mudanças backwards compatible]

### Fixed
- [Correções de bugs]

### Removed
- [Funcionalidades removidas]

---

## [1.3.0] - 2025-01-10

### Added
- [Novas funcionalidades]

---

## [1.0.0] - 2025-01-01

### Added
- Versão inicial
```

---

## 🔄 Fluxo de Trabalho

### 1. Desenvolvimento

```bash
# Edite o arquivo do prompt
vim agents/meu-agente/versions/v1.0.0-agente.md

# Adicione entrada no [Unreleased] do CHANGELOG
vim agents/meu-agente/CHANGELOG.md
```

### 2. Decida a Versão

| Mudança | Versão |
|---------|--------|
| Quebrando? | `MAJOR` |
| Nova feature? | `MINOR` |
| Bug fix? | `PATCH` |

### 3. Crie Nova Versão

```bash
# Copie arquivo com nova versão
cp agents/meu-agente/versions/v1.0.0-agente.md \
   agents/meu-agente/versions/v1.1.0-agente.md

# Edite cabeçalho para nova versão
# ## Versão 1.0.0 → ## Versão 1.1.0
```

### 4. Atualize CHANGELOG

```markdown
## [Unreleased]
→ move para nova versão ↓

## [1.1.0] - 2025-01-XX
```

### 5. Commit

```bash
git add agents/meu-agente/
git commit -m "feat(agent): v1.1.0 - add nova funcionalidade

- Added tool X
- Updated fluxo Y"
```

---

## 📊 Tabela de Decisão Rápida

| Pergunta | Resposta | Versão |
|----------|----------|--------|
| Quebra comportamento existente? | Sim | **MAJOR** |
| Adiciona nova funcionalidade? | Sim | **MINOR** |
| Corrige bug mantendo comportamento? | Sim | **PATCH** |
| Apenas documentação? | - | **PATCH** |

---

## 🎯 Exemplos Reais

### Exemplo 1: Correção (PATCH)

```markdown
## [1.3.9] - 2025-01-16

### Fixed
- **Recibos:** Corrigido erro onde recibo não era gerado quando evento tinha imagem mas usuário não tinha anuidade
```

### Exemplo 2: Nova Feature (MINOR)

```markdown
## [1.3.0] - 2025-01-10

### Added
- **Anuidade:** Fluxo now oferece inclusão de anuidade durante inscrição
- **Validação:** Verifica pendência de anuidade antes de finalizar

### Changed
- Atualizada mensagem de sucesso para incluir anuidade quando aplicável
```

### Exemplo 3: Breaking Change (MAJOR)

```markdown
## [2.0.0] - 2025-02-01

### Breaking Changes
- **Contexto:** Regra de contexto agora valida session_id ANTES de qualquer tool
- **Tools:** `inscrever_direto` removido → use fluxo completo

### Added
- Nova validação de sessão em todos os fluxos
- Tool `validar_sessao` para checagem explícita

### Migration Guide
- Adicione validação de session_id no início de cada fluxo
- Substitua chamadas diretas a `inscrever_direto` pelo fluxo completo
```

---

## ✅ Checklist

Antes de publicar nova versão:

- [ ] Versão incrementada corretamente (semver)
- [ ] Arquivo do prompt atualizado com nova versão
- [ ] CHANGELOG atualizado com data e mudanças
- [ ] Testes executados para validar mudanças
- [ ] Breaking changes documentadas (se aplicável)
- [ ] Migration guide incluído (se MAJOR)

---

**Versão deste documento:** 1.0.0
**Última atualização:** 2025-01-XX
