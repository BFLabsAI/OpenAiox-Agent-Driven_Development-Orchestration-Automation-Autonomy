---
task: produceConversionCopy
responsavel: "@copy-chief"
responsavel_type: Agente
atomic_layer: Content
elicit: true
Entrada:
  - campo: messaging_inputs
    tipo: object
    origem: dg-cmo, founder-growth-lead, paid-media-lead
    obrigatorio: true
    validacao: "Must include offer, audience, objections, and CTA"
Saida:
  - campo: conversion_copy_system
    tipo: object
    destino: paid-media-lead, ux-conversion-lead
    persistido: true
Checklist:
  - "[ ] Build message hierarchy by funnel stage"
  - "[ ] Create copy variants per channel"
  - "[ ] Map objections to proof and mechanism"
  - "[ ] Publish testing matrix"
---

# produce-conversion-copy

Purpose: produce high-conversion messaging and copy assets.
