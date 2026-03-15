---
task: executeFounderLedGrowth
responsavel: "@founder-growth-lead"
responsavel_type: Agente
atomic_layer: Content
elicit: true
Entrada:
  - campo: founder_context
    tipo: object
    origem: dg-cmo
    obrigatorio: true
    validacao: "Must include founder goals, audience, and channel constraints"
Saida:
  - campo: founder_growth_plan
    tipo: object
    destino: dg-cmo, copy-chief
    persistido: true
Checklist:
  - "[ ] Define founder positioning themes"
  - "[ ] Create outreach and authority content plan"
  - "[ ] Link founder actions to pipeline objectives"
  - "[ ] Define weekly founder operating cadence"
---

# execute-founder-led-growth

Purpose: run founder-led growth as a strategic demand channel.
