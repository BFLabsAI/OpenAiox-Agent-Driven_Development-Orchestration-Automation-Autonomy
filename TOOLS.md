# TOOLS.md - Local Notes

Skills define _how_ tools work. This file is for _your_ specifics — the stuff that's unique to your setup.

## What Goes Here

Things like:

- Camera names and locations
- SSH hosts and aliases
- Preferred voices for TTS
- Speaker/room names
- Device nicknames
- Anything environment-specific

## Examples

```markdown
### Cameras

- living-room → Main area, 180° wide angle
- front-door → Entrance, motion-triggered

### SSH

- home-server → 192.168.1.100, user: admin

### TTS

- Preferred voice: "Nova" (warm, slightly British)
- Default speaker: Kitchen HomePod
```

## Doc Hub Convention

- Central docs live under `doc-hub/`.
- Before creating new documentation, Falcon main should:
  - verificar se já existe uma pasta em `doc-hub/` que se encaixa no tema,
  - sugerir essa pasta ao BF (ex.: `doc-hub/personal-crm-skill/`, `doc-hub/agncy-automation/`, `doc-hub/consulting-skill/`),
  - perguntar se pode documentar lá ou se o BF prefere outra pasta,
  - só então criar/atualizar os arquivos no local alinhado.

## Browser Automation

### agent-browser (🌐)

- Purpose: headless browser automation CLI used by Falcon main for any browser-based tasks.
- Typical use cases:
  - Abrir/navegar em páginas web.
  - Clicar, digitar, preencher formulários.
  - Tirar snapshots, screenshots, PDFs e vídeos de fluxos.
  - Ler dados estruturados de páginas (texto, atributos, contagens).

#### Installation (system-level)

To enable full features from the skill:

```bash
npm install -g agent-browser
agent-browser install
# Optional, but recommended if dependencies are missing
agent-browser install --with-deps
```

Verify installation with:

```bash
which agent-browser
agent-browser --help
```

#### Current status on this VPS

- `agent-browser` binary installed at `/usr/bin/agent-browser`.
- Chrome downloaded and managed under `~/.agent-browser/browsers/`.
- Skill `agent-browser` available at `skills/agent-browser` and ready for browser automation.

## Documentation Helper

### clawddocs (📚)

- Purpose: fast navigation and querying of OpenClaw documentation (and possibly other linked docs) directly from the agent.
- Typical use cases:
  - "Como configura X no OpenClaw?" → usar clawddocs para buscar na docs oficial.
  - Encontrar páginas específicas em `docs.openclaw.ai` sem precisar abrir manualmente no navegador.
  - Responder dúvidas sobre ferramentas/skills/comandos com base na doc mais recente.

- Skill installed at: `skills/clawddocs`.
- When I need authoritative info on OpenClaw behavior/config/tools, I should prefer clawddocs over memória solta ou chute.

## Deep Research

### deep-research-pro (🔬)

- Purpose: executar pesquisas profundas multi-fonte na web e gerar relatórios bem estruturados com citações.
- Características principais:
  - Quebra o tema em sub-perguntas.
  - Faz várias buscas (DuckDuckGo web/news) por sub-pergunta.
  - Lê o conteúdo completo de 3–5 fontes chave.
  - Sintetiza tudo em um relatório markdown com: Executive Summary, temas, key takeaways, lista de fontes e metodologia.
  - Sem necessidade de APIs pagas; usa `ddg` script + `curl`.

- Requisitos (paths do SKILL):
  - Script DDG: `/home/clawdbot/clawd/skills/ddg-search/scripts/ddg` (pode precisar ajuste neste ambiente se o path for diferente).
  - `curl` instalado.

- Uso típico com Falcon main:
  - Quando o BF pedir "faz uma pesquisa profunda sobre X" ou "deep dive em Y", seguir o fluxo do SKILL (clarificar objetivo, planejar sub-perguntas, buscar, ler, sintetizar, salvar relatório).
  - Salvar relatórios em uma pasta de pesquisa (ex.: `~/clawd/research/<slug>/report.md` ou equivalente adaptado ao nosso workspace).

- Skill installed at: `skills/deep-research-pro`.

## Competitive Intelligence

### competitor-analyzer

- Purpose: gerar análises estruturadas de concorrentes (empresa ou produto) rapidamente.
- O que o script produz:
  - Company Overview – o que fazem, mercado/posicionamento.
  - Pricing Analysis – planos, tiers, detalhes de free tier.
  - Social Presence – atividade em Twitter/X, LinkedIn, GitHub etc.
  - Recent News – anúncios recentes, funding, lançamentos.
  - Strengths & Weaknesses – um mini SWOT da empresa.

- Uso típico:
  - `./analyze.sh "Nome da Empresa"` ou `./analyze.sh "https://site.com"` dentro da pasta da skill.
  - Integrado ao Falcon, eu devo usar essa skill quando você pedir algo como "faz uma análise de concorrentes da [empresa/produto]".
  - A skill se apoia em busca web (DuckDuckGo) + `curl` para coletar dados e gerar um relatório markdown.

- Requisitos:
  - `curl` instalado.
  - Acesso à internet para web search.

- Skill installed at: `skills/competitor-analyzer`.

---
Add whatever helps you do your job. This is your cheat sheet.
