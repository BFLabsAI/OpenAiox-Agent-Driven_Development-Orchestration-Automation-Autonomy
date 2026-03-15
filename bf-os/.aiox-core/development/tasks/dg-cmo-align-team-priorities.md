---
task: alignTeamPriorities
responsavel: "@dg-cmo"
responsavel_type: Agente
atomic_layer: Strategy
elicit: true
Entrada:
  - campo: sprint_context
    tipo: object
    origem: user input
    obrigatorio: true
Saida:
  - campo: priority_matrix
    tipo: object
    destino: entire squad
    persistido: true
Checklist:
  - "[ ] Prioritize by pipeline impact"
  - "[ ] Assign owner and due date per item"
  - "[ ] Publish sprint commitments"
---

# dg-cmo-align-team-priorities
