---
task: auditCrmQuality
responsavel: "@crm-lifecycle-lead"
responsavel_type: Agente
atomic_layer: Analysis
elicit: false
Entrada:
  - campo: crm_export
    tipo: object
    origem: crm system
    obrigatorio: true
Saida:
  - campo: crm_quality_report
    tipo: object
    destino: dg-cmo
    persistido: true
Checklist:
  - "[ ] Validate lifecycle field completeness"
  - "[ ] Flag stale and orphan records"
  - "[ ] Publish remediation actions"
---

# crm-lifecycle-lead-audit-crm-quality
