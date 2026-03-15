---
task: optimizeChannelMix
responsavel: "@paid-media-lead"
responsavel_type: Agente
atomic_layer: Analysis
elicit: true
Entrada:
  - campo: channel_metrics
    tipo: object
    origem: analytics-dashboard-lead
    obrigatorio: true
Saida:
  - campo: budget_reallocation_plan
    tipo: object
    destino: dg-cmo
    persistido: true
Checklist:
  - "[ ] Evaluate channel efficiency"
  - "[ ] Reallocate spend by performance"
  - "[ ] Define next test wave"
---

# paid-media-lead-optimize-channel-mix
