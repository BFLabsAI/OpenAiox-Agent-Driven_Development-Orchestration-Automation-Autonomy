---
task: executePaidAcquisition
responsavel: "@paid-media-lead"
responsavel_type: Agente
atomic_layer: Strategy
elicit: true
Entrada:
  - campo: paid_media_brief
    tipo: object
    origem: dg-cmo
    obrigatorio: true
    validacao: "Include budget, channels, audience, and CPA targets"
Saida:
  - campo: paid_media_execution_report
    tipo: object
    destino: dg-cmo, analytics-dashboard-lead
    persistido: true
Checklist:
  - "[ ] Build channel strategy by intent"
  - "[ ] Launch test matrix for creatives and offers"
  - "[ ] Monitor spend, CPL/CPA, and lead quality"
  - "[ ] Recommend scaling and cuts"
---

# execute-paid-acquisition

Purpose: run and optimize paid channel execution for qualified demand.
