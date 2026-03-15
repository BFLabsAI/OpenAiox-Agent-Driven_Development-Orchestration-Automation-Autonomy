---
task: authorAutonomousPaidMediaPrd
responsavel: "@pm"
responsavel_type: Agente
atomic_layer: Product
elicit: true
Entrada:
  - campo: strategy_inputs
    tipo: object
    origem: dg-cmo, revops-strategist, paid-media-lead, analytics-dashboard-lead
    obrigatorio: true
Saida:
  - campo: apms_prd
    tipo: markdown
    destino: architect, po, sm
    persistido: true
Checklist:
  - "[ ] Define user personas and jobs"
  - "[ ] Define functional and non-functional requirements"
  - "[ ] Define milestones and acceptance criteria"
---

# author-autonomous-paid-media-prd

Purpose: produce production-grade PRD for APMS initiative.
