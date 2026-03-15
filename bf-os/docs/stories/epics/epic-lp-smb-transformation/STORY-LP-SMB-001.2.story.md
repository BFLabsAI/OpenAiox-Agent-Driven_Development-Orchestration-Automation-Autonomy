# Story: Visual Design - Business-Friendly Aesthetic

## Story ID
STORY-LP-SMB-001.2

## Status
Done

## Objective
Transform the visual design from dark cyber/tech aesthetic to a warm, approachable, business-friendly design that SMB owners feel comfortable with.

## Current Design Issues
1. Dark navy background (#020617) with cyan accents feels technical/cold
2. Dashboard shows code scrolling, terminal-like interface
3. "BFLABS_NEXUS_ENGINE_v2.4" label is intimidating
4. Glassmorphism and glow effects feel futuristic/techy
5. Monospace fonts and code-like elements create distance

## Target Design Direction
1. **Color Palette**: Warm, professional, inviting
   - Primary: Deep blue (trust) or warm gradient
   - Accent: Orange/amber (energy, action) - already in copy
   - Background: Light/white or warm gradient (approachable)

2. **Visual Elements**: Business scenarios, not tech interfaces
   - Replace code logs with business metrics dashboards
   - Show growth charts, not technical waveforms
   - Human-centric imagery where possible

3. **Typography**: Clean, professional, readable
   - Remove monospace/code fonts
   - Use modern sans-serif throughout

4. **Spacing & Layout**: Airy, breathable, uncluttered
   - Reduce dense tech visual noise
   - Increase white space

## Design System Changes

### Color Tokens (suggested)
```
Primary: #1e3a5f (Trust blue) or keep current but lighten
Accent: #f59e0b (Warm amber/orange) - conversion optimized
Background: #fafafa or gradient (warm, light)
Surface: #ffffff (Clean cards)
Text: #1f2937 (Readable dark)
```

### Component Updates
- [ ] GlassCard: Reduce transparency, warmer tones
- [ ] Button: Keep high contrast (orange/amber for CTA)
- [ ] Dashboard mockup: Business metrics, not code

## File List
- `/src/index.css` - Update color variables
- `/tailwind.config.cjs` - Update theme colors
- `/src/components/ui/GlassCard.tsx` - Redesign with warmer aesthetic
- `/src/components/ui/Button.tsx` - Verify contrast and warmth

## Acceptance Criteria
- [ ] Color palette feels warm and approachable
- [ ] No code/terminal-like visual elements
- [ ] Dashboard shows business outcomes (revenue, growth, efficiency)
- [ ] Typography is clean and professional (no monospace)
- [ ] Design maintains premium feel without being intimidating
- [ ] CTA buttons stand out with high contrast

## References
- Original copy-landing-page.md suggests: "Primária: Azul escuro (confiança), Secundária: Laranja/Âmbar (energia, ação)"
