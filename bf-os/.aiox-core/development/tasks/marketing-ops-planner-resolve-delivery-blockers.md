---
task: resolveDeliveryBlockers
responsavel: "@marketing-ops-planner"
responsavel_type: Agente
atomic_layer: Config
elicit: false
Entrada:
  - campo: delivery_status
    tipo: object
    origem: campaign execution
    obrigatorio: true
Saida:
  - campo: blocker_resolution_plan
    tipo: object
    destino: dg-cmo
    persistido: true
Checklist:
  - "[ ] Identify critical blockers"
  - "[ ] Assign mitigation owners"
  - "[ ] Rebaseline timeline"
---

# marketing-ops-planner-resolve-delivery-blockers
