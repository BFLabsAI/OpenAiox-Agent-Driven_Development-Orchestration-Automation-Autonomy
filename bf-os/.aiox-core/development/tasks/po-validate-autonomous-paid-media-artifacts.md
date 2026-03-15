---
task: validateAutonomousPaidMediaArtifacts
responsavel: "@po"
responsavel_type: Agente
atomic_layer: Governance
elicit: true
Entrada:
  - campo: apms_docs
    tipo: object
    origem: pm, architect
    obrigatorio: true
Saida:
  - campo: apms_implementation_plan
    tipo: markdown
    destino: sm, dev, qa
    persistido: true
Checklist:
  - "[ ] Validate traceability from strategy to implementation"
  - "[ ] Validate scope boundaries and release slices"
  - "[ ] Approve stories readiness criteria"
---

# validate-autonomous-paid-media-artifacts

Purpose: validate and approve APMS planning artifacts for execution.
