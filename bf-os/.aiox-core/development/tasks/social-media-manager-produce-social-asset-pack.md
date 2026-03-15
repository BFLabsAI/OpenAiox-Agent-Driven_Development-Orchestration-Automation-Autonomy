---
task: produceSocialAssetPack
responsavel: "@social-media-manager"
responsavel_type: Agente
atomic_layer: Content
elicit: true
Entrada:
  - campo: social_asset_brief
    tipo: object
    origem: dg-cmo, copy-chief, social-media-manager
    obrigatorio: true
    validacao: "Must include channel, format, angle, CTA, and production constraints"
Saida:
  - campo: social_asset_pack
    tipo: object
    destino: paid-media-lead, marketing-ops-planner, execution team
    persistido: true
Checklist:
  - "[ ] Write final script or caption"
  - "[ ] Produce image prompts or visual direction"
  - "[ ] Define shot list, editing notes, and asset specs"
  - "[ ] Package publishing notes and CTA"
---

# social-media-manager-produce-social-asset-pack

Purpose: generate production-ready social assets for content execution.
