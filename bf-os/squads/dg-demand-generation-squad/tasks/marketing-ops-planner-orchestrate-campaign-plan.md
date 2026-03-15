---
task: orchestrateCampaignPlan
responsavel: "@marketing-ops-planner"
responsavel_type: Agente
atomic_layer: Config
elicit: true
Entrada:
  - campo: campaign_inputs
    tipo: object
    origem: dg-cmo, specialists
    obrigatorio: true
    validacao: "Must include objectives, owners, dependencies, and dates"
Saida:
  - campo: integrated_campaign_plan
    tipo: object
    destino: entire squad
    persistido: true
Checklist:
  - "[ ] Build integrated timeline with owners"
  - "[ ] Map dependencies and risks"
  - "[ ] Define sprint checkpoints"
  - "[ ] Publish delivery dashboard"
---

# orchestrate-campaign-plan

Purpose: transform strategy into clear execution timeline and ownership.
