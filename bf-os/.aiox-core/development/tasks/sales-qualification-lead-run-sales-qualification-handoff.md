---
task: runSalesQualificationHandoff
responsavel: "@sales-qualification-lead"
responsavel_type: Agente
atomic_layer: Analysis
elicit: true
Entrada:
  - campo: qualification_inputs
    tipo: object
    origem: crm-lifecycle-lead, revops-strategist
    obrigatorio: true
    validacao: "Must include scoring model and handoff SLA"
Saida:
  - campo: qualification_handoff_protocol
    tipo: object
    destino: dg-cmo
    persistido: true
Checklist:
  - "[ ] Define MQL and SQL criteria"
  - "[ ] Set disqualification reasons"
  - "[ ] Align handoff package for sales"
  - "[ ] Publish feedback loop with sales"
---

# run-sales-qualification-handoff

Purpose: ensure high-confidence lead qualification and sales handoff.
