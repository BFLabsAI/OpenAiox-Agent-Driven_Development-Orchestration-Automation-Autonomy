---
task: designAutonomousPaidMediaArchitecture
responsavel: "@architect"
responsavel_type: Agente
atomic_layer: Architecture
elicit: true
Entrada:
  - campo: apms_prd
    tipo: markdown
    origem: pm
    obrigatorio: true
Saida:
  - campo: apms_architecture
    tipo: markdown
    destino: dev, po, qa
    persistido: true
Checklist:
  - "[ ] Define component and service boundaries"
  - "[ ] Define data model and sync strategy"
  - "[ ] Define security and audit model"
---

# design-autonomous-paid-media-architecture

Purpose: define technical architecture for APMS delivery.
