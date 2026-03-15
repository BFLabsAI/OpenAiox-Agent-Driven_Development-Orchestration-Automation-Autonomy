---
task: calibrateLeadScoring
responsavel: "@sales-qualification-lead"
responsavel_type: Agente
atomic_layer: Analysis
elicit: false
Entrada:
  - campo: closed_loop_feedback
    tipo: object
    origem: sales outcomes
    obrigatorio: true
Saida:
  - campo: updated_scoring_model
    tipo: object
    destino: crm-lifecycle-lead
    persistido: true
Checklist:
  - "[ ] Compare score vs conversion outcomes"
  - "[ ] Update thresholds and rules"
  - "[ ] Publish calibration changes"
---

# sales-qualification-lead-calibrate-lead-scoring
