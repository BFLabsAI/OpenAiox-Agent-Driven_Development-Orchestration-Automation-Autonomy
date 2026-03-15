# Story: Content Strategy - Business Language Translation

## Story ID
STORY-LP-SMB-001.1

## Status
Done

## Objective
Audit and rewrite all landing page copy to remove technical jargon and translate concepts into business language that SMB owners understand and relate to.

## Current Issues
1. Hero uses terms like "Cross-platform", "Smarter, Faster, Sem Gargalos" (vague tech)
2. Dashboard shows code logs: "model.analyze(data)", "extracting_insights()"
3. Solution section uses "API" as a benefit (technical, not business value)
4. Visual elements reference "BFLABS_NEXUS_ENGINE_v2.4" (intimidating)
5. Section labels like "MÉTRICAS DE IA" (focuses on tech, not outcome)

## Required Changes

### HeroSection.tsx
- [ ] Replace "Cross-platform" pill with business-focused tagline
- [ ] Change "O Futuro da sua operação / Smarter, Faster, Sem Gargalos" to business outcome headline
- [ ] Rewrite subheadline to focus on growth/scaling, not "inteligência artificial aplicada"
- [ ] Transform dashboard from code/tech metrics to business outcome visualization

### SolutionSection.tsx
- [ ] Replace "API" stat with business outcome (e.g., "Sistemas Conectados")
- [ ] Translate technical benefits to business impact
- [ ] Remove "MÉTRICAS DE IA" label - use "RESULTADOS REAIS" or similar

### All Sections
- [ ] Audit every text element for technical jargon
- [ ] Replace tech terms with business equivalents:
  - API → Sistemas Conectados / Integração Automática
  - Model/Engine → Sistema Inteligente
  - Extracting insights → Análise em Tempo Real
  - Automation → Execução Automática

## Acceptance Criteria
- [ ] Zero technical jargon in user-facing copy
- [ ] All benefits framed as business outcomes (revenue, time saved, growth)
- [ ] Headlines speak to business pain points, not technology
- [ ] Subheadlines explain value in plain Portuguese
- [ ] Consistent tone: professional but approachable

## File List
- `/src/components/sections/HeroSection.tsx`
- `/src/components/sections/SolutionSection.tsx`
- `/src/components/sections/RealitySection.tsx`
- `/src/components/sections/TensionSection.tsx`
- `/src/components/sections/AuthoritySection.tsx`

## Notes
- Preserve conversion-optimized structure from copy-landing-page.md
- Keep CTA buttons and trust signals intact
- Focus on "what it does for business" not "how it works technically"
