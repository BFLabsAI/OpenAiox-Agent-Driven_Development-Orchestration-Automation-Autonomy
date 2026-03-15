---
task: runMessageTesting
responsavel: "@copy-chief"
responsavel_type: Agente
atomic_layer: Content
elicit: false
Entrada:
  - campo: copy_variants
    tipo: object
    origem: produceConversionCopy
    obrigatorio: true
Saida:
  - campo: message_testing_report
    tipo: object
    destino: paid-media-lead
    persistido: true
Checklist:
  - "[ ] Define variant matrix"
  - "[ ] Track performance by segment"
  - "[ ] Select winners and next tests"
---

# copy-chief-run-message-testing
