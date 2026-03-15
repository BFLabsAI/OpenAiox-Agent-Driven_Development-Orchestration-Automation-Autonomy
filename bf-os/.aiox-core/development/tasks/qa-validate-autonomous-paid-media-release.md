---
task: validateAutonomousPaidMediaRelease
responsavel: "@qa"
responsavel_type: Agente
atomic_layer: Quality
elicit: true
Entrada:
  - campo: implementation_increment
    tipo: object
    origem: dev
    obrigatorio: true
Saida:
  - campo: release_readiness_report
    tipo: markdown
    destino: po, falcon
    persistido: true
Checklist:
  - "[ ] Validate functional coverage against stories"
  - "[ ] Validate security and permission rules"
  - "[ ] Validate regression and rollback readiness"
---

# validate-autonomous-paid-media-release

Purpose: certify APMS increment for controlled rollout.
