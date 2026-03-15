---
task: defineCorporateDirective
responsavel: "@falcon"
responsavel_type: Agente
atomic_layer: Strategy
elicit: true
Entrada:
  - campo: strategic_context
    tipo: object
    origem: user input
    obrigatorio: true
    validacao: "Must include business goals, constraints, and horizon"
Saida:
  - campo: corporate_directive
    tipo: object
    destino: aiox-master, dg-cmo
    persistido: true
Checklist:
  - "[ ] Define objective, scope, and success criteria"
  - "[ ] Define constraints and non-negotiables"
  - "[ ] Assign executive owners"
---

# falcon-define-corporate-directive

Purpose: establish company-level directive for leadership execution.
