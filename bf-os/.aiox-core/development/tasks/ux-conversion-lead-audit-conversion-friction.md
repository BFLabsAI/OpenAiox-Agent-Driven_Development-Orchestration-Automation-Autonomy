---
task: auditConversionFriction
responsavel: "@ux-conversion-lead"
responsavel_type: Agente
atomic_layer: Analysis
elicit: false
Entrada:
  - campo: user_behavior_data
    tipo: object
    origem: analytics-dashboard-lead
    obrigatorio: true
Saida:
  - campo: friction_audit_report
    tipo: object
    destino: dg-cmo
    persistido: true
Checklist:
  - "[ ] Identify drop-off points"
  - "[ ] Prioritize friction by impact"
  - "[ ] Recommend UX experiments"
---

# ux-conversion-lead-audit-conversion-friction
