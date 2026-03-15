---
task: buildKpiDashboardSystem
responsavel: "@analytics-dashboard-lead"
responsavel_type: Agente
atomic_layer: Analysis
elicit: true
Entrada:
  - campo: kpi_requirements
    tipo: object
    origem: dg-cmo, revops-strategist
    obrigatorio: true
    validacao: "Must include KPI definitions, targets, and cadence"
Saida:
  - campo: dashboard_system
    tipo: object
    destino: entire squad
    persistido: true
Checklist:
  - "[ ] Define KPI dictionary and formulas"
  - "[ ] Build dashboard hierarchy (exec, tactical, operational)"
  - "[ ] Implement drill-down and alert logic"
  - "[ ] Publish weekly insight summary"
---

# build-kpi-dashboard-system

Purpose: build KPI intelligence system for weekly decisions.
