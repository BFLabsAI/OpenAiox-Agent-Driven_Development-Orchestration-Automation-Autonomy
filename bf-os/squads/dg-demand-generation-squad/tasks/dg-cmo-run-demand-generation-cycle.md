---
task: runDemandGenerationCycle
responsavel: "@dg-cmo"
responsavel_type: Agente
atomic_layer: Strategy
elicit: true
Entrada:
  - campo: business_context
    tipo: object
    origem: user input
    obrigatorio: true
    validacao: "Must include offer, audience, and revenue target"
Saida:
  - campo: weekly_operating_plan
    tipo: object
    destino: squad execution
    persistido: true
Checklist:
  - "[ ] Confirm weekly revenue and pipeline target"
  - "[ ] Align priorities per specialist"
  - "[ ] Define experiments, owners, and deadlines"
  - "[ ] Define KPI scoreboard and review ceremony"
---

# run-demand-generation-cycle

Purpose: create a weekly operating cadence for the full marketing team.
