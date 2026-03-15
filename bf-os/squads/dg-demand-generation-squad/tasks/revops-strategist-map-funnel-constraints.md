---
task: mapFunnelConstraints
responsavel: "@revops-strategist"
responsavel_type: Agente
atomic_layer: Analysis
elicit: true
Entrada:
  - campo: funnel_data
    tipo: object
    origem: analytics-dashboard-lead
    obrigatorio: true
Saida:
  - campo: constraint_map
    tipo: object
    destino: dg-cmo
    persistido: true
Checklist:
  - "[ ] Identify top stage bottlenecks"
  - "[ ] Quantify impact and root cause"
  - "[ ] Recommend correction plan"
---

# revops-strategist-map-funnel-constraints
