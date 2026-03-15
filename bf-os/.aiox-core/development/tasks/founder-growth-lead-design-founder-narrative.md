---
task: designFounderNarrative
responsavel: "@founder-growth-lead"
responsavel_type: Agente
atomic_layer: Content
elicit: true
Entrada:
  - campo: founder_positioning_inputs
    tipo: object
    origem: dg-cmo
    obrigatorio: true
Saida:
  - campo: founder_narrative_framework
    tipo: object
    destino: copy-chief
    persistido: true
Checklist:
  - "[ ] Define narrative pillars"
  - "[ ] Map proofs and stories"
  - "[ ] Align narrative to offers"
---

# founder-growth-lead-design-founder-narrative
