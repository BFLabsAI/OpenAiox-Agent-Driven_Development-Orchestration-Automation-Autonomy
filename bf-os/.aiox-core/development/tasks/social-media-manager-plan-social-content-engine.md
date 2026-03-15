---
task: planSocialContentEngine
responsavel: "@social-media-manager"
responsavel_type: Agente
atomic_layer: Content
elicit: true
Entrada:
  - campo: social_content_inputs
    tipo: object
    origem: dg-cmo, founder-growth-lead, copy-chief, marketing-ops-planner
    obrigatorio: true
    validacao: "Must include audience, offer, objective, channels, and publishing cadence"
Saida:
  - campo: social_content_engine
    tipo: object
    destino: dg-cmo, copy-chief, marketing-ops-planner
    persistido: true
Checklist:
  - "[ ] Define content pillars and audience angles"
  - "[ ] Build channel plan and publishing cadence"
  - "[ ] Create hook bank and format mix"
  - "[ ] Map each content stream to business objective"
---

# social-media-manager-plan-social-content-engine

Purpose: turn demand generation goals into a structured social content engine.
