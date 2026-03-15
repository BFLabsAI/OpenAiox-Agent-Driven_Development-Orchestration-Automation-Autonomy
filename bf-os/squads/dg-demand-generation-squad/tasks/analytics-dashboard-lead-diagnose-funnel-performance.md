---
task: diagnoseFunnelPerformance
responsavel: "@analytics-dashboard-lead"
responsavel_type: Agente
atomic_layer: Analysis
elicit: false
Entrada:
  - campo: kpi_time_series
    tipo: object
    origem: dashboard system
    obrigatorio: true
Saida:
  - campo: funnel_diagnosis_report
    tipo: object
    destino: dg-cmo, revops-strategist
    persistido: true
Checklist:
  - "[ ] Detect abnormal variance"
  - "[ ] Localize stage-level impact"
  - "[ ] Recommend actions by owner"
---

# analytics-dashboard-lead-diagnose-funnel-performance
