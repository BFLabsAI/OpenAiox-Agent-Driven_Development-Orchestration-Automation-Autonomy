---
task: designAutonomousPaidMediaOperatingModel
responsavel: "@paid-media-lead"
responsavel_type: Agente
atomic_layer: Strategy
elicit: true
Entrada:
  - campo: revops_blueprint
    tipo: object
    origem: revops-strategist
    obrigatorio: true
Saida:
  - campo: paid_media_operating_model
    tipo: object
    destino: pm, marketing-ops-planner, architect
    persistido: true
Checklist:
  - "[ ] Define operating model for campaign planning/execution"
  - "[ ] Define risk controls and approval gates"
  - "[ ] Define channel and budget governance"
---

# design-autonomous-paid-media-operating-model

Purpose: define autonomous paid media operation model with governance and scalability.
