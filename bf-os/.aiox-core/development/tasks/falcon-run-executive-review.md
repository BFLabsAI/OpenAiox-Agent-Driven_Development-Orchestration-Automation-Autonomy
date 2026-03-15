---
task: runExecutiveReview
responsavel: "@falcon"
responsavel_type: Agente
atomic_layer: Analysis
elicit: true
Entrada:
  - campo: executive_reports
    tipo: object
    origem: aiox-master, dg-cmo
    obrigatorio: true
    validacao: "Must include plan status, risks, and KPI deltas"
Saida:
  - campo: executive_decisions
    tipo: object
    destino: leadership layer
    persistido: true
Checklist:
  - "[ ] Review strategic progress against directive"
  - "[ ] Resolve cross-functional blockers"
  - "[ ] Approve next-cycle priorities"
---

# falcon-run-executive-review

Purpose: run the executive governance loop and issue decisions.
