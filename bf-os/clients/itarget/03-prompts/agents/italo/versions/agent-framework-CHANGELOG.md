# Changelog - Agente Ítalo

All notable changes to the Ítalo agent will be documented in this file.

---

## [1.3.8] - 2025-01-16

### Fixed
- **Recibos:** Corrigido erro onde recibo não era gerado quando evento tinha imagem mas usuário não tinha anuidade
- **Formatação:** Removido `type: "cta_url"` incorreto de cards de carrossel, substituído por `type: "BUTTON"`

### Changed
- Atualizado módulo de tools para refletir ordem correta de execução

---

## [1.3.7] - 2025-01-15

### Fixed
- Corrigido crash quando `activityLocation` era null

---

## [1.3.6] - 2025-01-14

### Changed
- Melhorada mensagem de erro para eventos esgotados

---

## [1.3.5] - 2025-01-12

### Fixed
- Corrigido formatação de telefone quando vinha com +55

---

## [1.3.4] - 2025-01-10

### Fixed
- Corrigido tool `minhas_inscricoes` sendo chamado durante fluxo de inscrição

---

## [1.3.0] - 2025-01-08

### Added
- **Fluxo de Cancelamento:** Novo fluxo para permitir cancelamento de inscrições
- **Tool `cancelar_inscricao`:** Nova tool para cancelamentos
- **Validação de prazos:** Verifica se cancelamento é permitido (24h antes)

### Changed
- Atualizado menu principal para incluir opção de cancelamento

---

## [1.2.0] - 2025-01-05

### Added
- **Tool `minhas_inscricoes`:** Lista todas as inscrições do usuário
- **Formatação dinâmica:** Carrossel ou lista baseado em quantidade de eventos
- **Validação de imagem:** Carrossel só usado quando 2+ eventos com imagem

---

## [1.1.0] - 2025-01-03

### Added
- **Suporte a Anuidade:** Fluxo agora oferece inclusão de anuidade durante inscrição
- **Validação de pendência:** Verifica se usuário tem anuidade pendente antes de finalizar
- **Pergunta opcional:** "Deseja incluir a anuidade por R$ XX?"

### Changed
- Atualizada mensagem de sucesso para incluir anuidade quando aplicável

---

## [1.0.0] - 2025-01-01

### Added
- Versão inicial do agente Ítalo
- Implementação de fluxo de busca de eventos
- Implementação de fluxo de inscrição
- Integração com iTarget API
- Suporte a PIX, Boleto e Cartão de Crédito

---

## Format

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) format.

## Versioning

This project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html):

- **MAJOR**: Incompatible API changes
- **MINOR**: Backwards-compatible functionality additions
- **PATCH**: Backwards-compatible bug fixes
