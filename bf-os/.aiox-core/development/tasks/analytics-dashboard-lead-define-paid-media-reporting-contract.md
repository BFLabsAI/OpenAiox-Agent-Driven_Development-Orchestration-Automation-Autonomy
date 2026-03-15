---
task: definePaidMediaReportingContract
responsavel: "@analytics-dashboard-lead"
responsavel_type: Agente
atomic_layer: Analytics
elicit: true
Entrada:
  - campo: autonomous_execution_backlog
    tipo: object
    origem: marketing-ops-planner
    obrigatorio: true
Saida:
  - campo: reporting_contract
    tipo: object
    destino: pm, architect, dev
    persistido: true
Checklist:
  - "[ ] Define KPI dictionary and formulas"
  - "[ ] Define report SLAs and freshness targets"
  - "[ ] Define diagnostics and benchmark outputs"
---

# define-paid-media-reporting-contract

Purpose: establish reporting and KPI contracts for build and operations.
