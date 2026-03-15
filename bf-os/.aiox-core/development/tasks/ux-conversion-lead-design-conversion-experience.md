---
task: designConversionExperience
responsavel: "@ux-conversion-lead"
responsavel_type: Agente
atomic_layer: Layout
elicit: true
Entrada:
  - campo: ux_inputs
    tipo: object
    origem: copy-chief, paid-media-lead
    obrigatorio: true
    validacao: "Must include copy hierarchy, target actions, and traffic sources"
Saida:
  - campo: conversion_ux_spec
    tipo: object
    destino: dg-cmo, analytics-dashboard-lead
    persistido: true
Checklist:
  - "[ ] Audit conversion friction and user path"
  - "[ ] Design conversion-first page structure"
  - "[ ] Ensure consistency with copy hierarchy"
  - "[ ] Define experiment backlog"
---

# design-conversion-experience

Purpose: design and optimize conversion paths with UX rigor.
