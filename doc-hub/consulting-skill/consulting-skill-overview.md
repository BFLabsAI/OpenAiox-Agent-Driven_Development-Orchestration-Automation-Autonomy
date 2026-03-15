# Consulting Skill Overview (💼)

## 1. Purpose & Role

The `consulting` skill is a **consulting practice management system**. It is designed to support a solo consultant or boutique firm in:

- scoping engagements properly,
- writing strong proposals,
- designing pricing strategies (especially value-based),
- structuring deliverables for impact,
- and navigating difficult client situations.

Important: it is explicitly **not a replacement** for your judgment as a consultant. It is a structured assistant and operating system for your consulting practice.

---

## 2. Privacy & Data Model

### 2.1. Storage Location

All consulting data is stored **locally** under:

```text
memory/consulting/
```

The skill defines these core files:

- `memory/consulting/engagements.json`  → lista de engajamentos ativos e passados.
- `memory/consulting/proposals.json`    → históricos e templates de propostas.
- `memory/consulting/deliverables.json` → estruturas de entregáveis.
- `memory/consulting/pricing.json`      → estratégias de precificação e benchmarks.
- `memory/consulting/relationships.json`→ notas sobre relacionamento com clientes.

### 2.2. Boundaries & Safety

- **Confidencialidade rígida por engajamento**
  - Nada de "misturar" dados entre clientes diferentes.
  - Nada de alimentar um CRM externo automaticamente.
  - Nada de salvar em nuvens terceiras.
- **Sem integrações automáticas com CRM/cloud**
  - O skill é deliberadamente local-first.
- **Posicionamento profissional**
  - Não toma decisões em nome do consultor.
  - Não substitui juízo profissional.
  - Serve como espinha dorsal para organização, qualidade e consistência.

---

## 3. Core Workflows

A skill descreve workflows centrais, cada um apoiado por scripts Python (conceituais) dentro de um diretório `scripts/`.

### 3.1. Scope Engagement

Caso de uso: "Help me scope this new client engagement".

Fluxo sugerido:

1. Você descreve o contexto do cliente e o "presenting problem" (ex.: "marketing strategy").
2. A skill chama logicamente:
   ```bash
   scripts/scope_engagement.py --client "Acme Corp" --presenting "marketing strategy"
   ```
3. Esse processo deve:
   - diferenciar **problema aparente** vs **problema real**,
   - definir **success metrics** (como saber se o projeto deu certo),
   - registrar o engajamento em `engagements.json`.

Resultado esperado: um escopo mais limpo, com objetivos claros, riscos e hipóteses.

### 3.2. Write Proposal

Caso de uso: "Write a proposal for the operations project".

Fluxo:

1. A partir de um engajamento já escopado (`ENG-123`), a skill invoca:
   ```bash
   scripts/write_proposal.py --engagement "ENG-123" --pricing "value-based"
   ```
2. Gera uma proposta estruturada com:
   - executive summary,
   - abordagem/metodologia,
   - investimento (preço, modelo de cobrança),
   - termos principais.
3. Registra a proposta em `proposals.json` para histórico e reuso.

### 3.3. Structure Pricing

Caso de uso: "How should I price this engagement?".

Fluxo:

1. Você fornece contexto sobre o tipo de engajamento e o valor estimado ao cliente (ex.: "$500K savings").
2. A skill usa algo como:
   ```bash
   scripts/structure_pricing.py --type "project" --value "$500K savings"
   ```
3. Resultado esperado:
   - recomendação de modelo de preço (fixo, retainer, success fee, híbrido),
   - possíveis **anchor points** (por ex.: percentual de valor capturado),
   - sugestão de faixas em função de benchmarks em `pricing.json`.

### 3.4. Structure Deliverable

Caso de uso: "Structure my findings for maximum impact".

Fluxo:

1. Você informa público (ex.: "C-suite") e tipo de entrega (ex.: "recommendation").
2. A skill roda:
   ```bash
   scripts/structure_findings.py --audience "C-suite" --type "recommendation"
   ```
3. Gera um outline de deliverable típico para consultoria:
   - recomendação principal logo no início,
   - evidências de suporte,
   - implicações e riscos,
   - plano de implementação.

### 3.5. Navigate Difficult Situation

Caso de uso: "Client is not implementing what we agreed".

Fluxo:

1. Você descreve a situação e o engajamento.
2. A skill imagina uma chamada a:
   ```bash
   scripts/navigate_situation.py --type "implementation-gap" --engagement "ENG-123"
   ```
3. Saída esperada:
   - um plano de conversa que:
     - mantém a relação,
     - reforça o compromisso do cliente,
     - traz o foco de volta para os objetivos acordados.

---

## 4. Reference Modules (Conceptual Guides)

O SKILL.md referencia uma série de documentos em `references/` que definem boas práticas:

- `references/scoping.md` → como fazer scoping profundo de engajamentos.
- `references/proposals.md` → como escrever propostas que fecham.
- `references/pricing.md` → princípios de pricing e value-based fees.
- `references/deliverables.md` → estruturas clássicas de entregáveis de consultoria.
- `references/relationships.md` → gestão de relacionamento com cliente.
- `references/difficult-conversations.md` → como lidar com conversas difíceis.
- `references/referrals.md` → como gerar referrals e expandir a prática.

Esses arquivos são o "playbook" intelectual de consultoria.

---

## 5. Scripts & Their Roles

Tabela de scripts definidos:

| Script                    | Função principal                             |
|---------------------------|----------------------------------------------|
| `scope_engagement.py`     | Scopar novo engajamento                      |
| `write_proposal.py`       | Escrever proposta ao cliente                 |
| `structure_pricing.py`    | Desenhar estratégia/modelo de pricing        |
| `structure_findings.py`   | Estruturar findings/deliverable              |
| `navigate_situation.py`   | Navegar desafio com cliente                  |
| `log_engagement.py`       | Logar detalhes de engajamento                |
| `track_deliverable.py`    | Acompanhar progresso de deliverable          |
| `generate_questions.py`   | Gerar discovery questions (perguntas-chave)  |

Na prática, dentro do OpenClaw, o Falcon não necessariamente roda esses scripts Python literalmente, mas **segue a intenção** deles ao operar sobre os arquivos JSON e gerar textos/estruturas.

---

## 6. How Falcon Should Use This Skill

Quando você mencionar coisas como:

- "tenho um novo projeto de consultoria com [cliente]",
- "me ajuda a escopar esse engajamento",
- "escreve uma proposta para [projeto]",
- "como devo precificar esse trabalho?",
- "como estruturo esse deliverable pro board?",
- "me ajuda a lidar com essa situação complicada com o cliente",

o Falcon deve:

1. Usar e/ou criar a estrutura em `memory/consulting/`.
2. Seguir os módulos de referência (`references/*.md`) para scoping, pricing, proposals, etc.
3. Registrar engajamentos, propostas, pricing e relacionamentos nos JSON correspondentes.
4. Sempre respeitar os guardrails de confidencialidade e independência.

---

## 7. Modo de Pensar (Inteligência Por Trás da Skill)

A inteligência central da `consulting` não é técnica, é de **método de consultoria**:

- Separar **problema apresentado** de **problema real**.
- Amarrar tudo a **success metrics** claras.
- Estruturar propostas e deliverables de forma que:
  - C-level consiga entender rápido,
  - o valor fique explícito,
  - a implementação seja viável.
- Tratar pricing como **estratégia de valor**, não só "hora x taxa".
- Enxergar engajamentos como relacionamentos de longo prazo, não só projetos pontuais.

O skill te dá uma estrutura consistente pra isso, e o Falcon main aplica essa estrutura aos teus casos reais, sempre com você como decisor final.
