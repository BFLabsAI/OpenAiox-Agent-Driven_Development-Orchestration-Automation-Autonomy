---
task: runCrmLifecycle
responsavel: "@crm-lifecycle-lead"
responsavel_type: Agente
atomic_layer: Config
elicit: true
Entrada:
  - campo: crm_lifecycle_requirements
    tipo: object
    origem: revops-strategist
    obrigatorio: true
    validacao: "Must include stages, triggers, SLAs, and ownership"
Saida:
  - campo: lifecycle_automation_plan
    tipo: object
    destino: dg-cmo, sales-qualification-lead
    persistido: true
Checklist:
  - "[ ] Configure lifecycle stages and transitions"
  - "[ ] Implement automation triggers and safeguards"
  - "[ ] Validate CRM data hygiene rules"
  - "[ ] Publish lifecycle QA checklist"
---

# run-crm-lifecycle

Purpose: implement lifecycle automation and CRM process quality.
