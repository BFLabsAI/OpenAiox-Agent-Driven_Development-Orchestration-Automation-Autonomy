# Story: Component Redesign - Business Dashboard

## Story ID
STORY-LP-SMB-001.3

## Status
Done

## Objective
Redesign the Hero dashboard and key visual components to showcase business outcomes instead of technical capabilities.

## Current Dashboard (HeroSection.tsx lines 62-167)
Problems:
- Shows code logs: "await model.analyze(data)", "extracting_insights()"
- Label: "BFLABS_NEXUS_ENGINE_v2.4" - intimidating tech label
- Metrics: "Efficiency 99.8%", "Tasks Executed 14.2M/hr" - abstract tech metrics
- Visual: Sine wave animation, terminal-like interface

## New Dashboard Concept
Show a **Business Operations Dashboard** that SMB owners relate to:

### Layout Structure (keep 3-panel design)
```
┌─────────────────────────────────────────────────────┐
│ [Logo] BF Labs Intelligence        [Status: Online] │
├──────────────┬──────────────────────────────────────┤
│ LEADS        │  GROWTH CHART                        │
│              │  ┌────────────────────────────┐      │
│  127 novos   │  │    ╱╲    ╱╲    ╱╲    ╱╲   │      │
│  hoje        │  │   ╱  ╲  ╱  ╲  ╱  ╲  ╱  ╲  │      │
│              │  │  ╱    ╲╱    ╲╱    ╲╱    ╲ │      │
│  +23% vs     │  └────────────────────────────┘      │
│  ontem       │  [Revenue trend showing growth]      │
├──────────────┼──────────────────────────────────────┤
│ FOLLOW-UPS   │  MÉTRICAS DE NEGÓCIO                 │
│              │  ┌──────────┐ ┌──────────┐          │
│  48          │  │ R$ 127K  │ │ +34%     │          │
│  automáticos │  │ Receita  │ │ Margem   │          │
│  esta semana │  │ Mensal   │ │ Lucro    │          │
│              │  └──────────┘ └──────────┘          │
└──────────────┴──────────────────────────────────────┘
```

### Content Requirements
Left Panel:
- Lead generation metrics ("127 leads qualificados hoje")
- Follow-up automation stats ("48 follow-ups automáticos")
- Time saved metrics ("12 horas economizadas esta semana")

Right Panel:
- Growth chart (upward trend, business growth)
- Revenue metrics (R$ amounts SMBs relate to)
- Margin improvement percentages
- Status indicators: "Sistema Ativo", "Automação Rodando"

### Visual Style
- Clean, modern business dashboard UI
- No code, no terminal elements
- No technical jargon labels
- Warm color accents on positive metrics
- Professional SaaS dashboard aesthetic

## Other Component Updates

### SolutionSection Stats
Replace:
- "API" → "Integração" with connected systems icon
- "Q.A." → "Qualificação" with lead quality visualization
- "0 hrs" → "Zero" with time/freedom metaphor

### RealitySection (if visual elements exist)
- Show business chaos (manual work) vs. business flow (automation)
- People working efficiently, not code executing

## File List
- `/src/components/sections/HeroSection.tsx` - Redesign dashboard (lines 62-167)
- `/src/components/sections/SolutionSection.tsx` - Update stat cards

## Acceptance Criteria
- [ ] Dashboard shows business metrics (leads, revenue, growth)
- [ ] Zero code/technical elements in visual components
- [ ] Labels in plain Portuguese business language
- [ ] Animations show business activity, not technical processes
- [ ] Visual hierarchy guides eye to value propositions
- [ ] Responsive design maintained
