---
task: createAutonomousPaidMediaStories
responsavel: "@sm"
responsavel_type: Agente
atomic_layer: Delivery
elicit: true
Entrada:
  - campo: apms_implementation_plan
    tipo: markdown
    origem: po
    obrigatorio: true
Saida:
  - campo: apms_stories
    tipo: object
    destino: dev, qa
    persistido: true
Checklist:
  - "[ ] Create execution-ready stories with acceptance criteria"
  - "[ ] Link stories to epic milestones"
  - "[ ] Include QA checkpoints per story"
---

# create-autonomous-paid-media-stories

Purpose: produce implementation-ready story set for APMS.
