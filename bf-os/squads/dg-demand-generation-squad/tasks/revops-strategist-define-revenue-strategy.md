---
task: defineRevenueStrategy
responsavel: "@revops-strategist"
responsavel_type: Agente
atomic_layer: Strategy
elicit: true
Entrada:
  - campo: revops_inputs
    tipo: object
    origem: dg-cmo
    obrigatorio: true
    validacao: "Include funnel stages and baseline conversion rates"
Saida:
  - campo: revops_blueprint
    tipo: object
    destino: dg-cmo, crm-lifecycle-lead, analytics-dashboard-lead
    persistido: true
Checklist:
  - "[ ] Define stage architecture and handoff criteria"
  - "[ ] Map bottlenecks and constraints"
  - "[ ] Define attribution assumptions"
  - "[ ] Publish RevOps scorecard"
---

# define-revenue-strategy

Purpose: define revenue architecture and RevOps operating model.
