# CTA Optimizer - General Purpose

## Purpose
Optimize call-to-action copy for better conversion rates across channels.

## Input Variables

```yaml
context: string  # What the CTA is for
stage: [awareness|consideration|decision]
channel: [email|landing-page|ad|social]
desired_action: string  # What we want them to do
friction_point: string  # What might stop them
```

## Prompt Template

```
Optimize CTA copy for the following scenario:

CONTEXT: {{context}}
FUNNEL STAGE: {{stage}}
CHANNEL: {{channel}}
DESIRED ACTION: {{desired_action}}
POTENTIAL FRICTION: {{friction_point}}

CTA BEST PRACTICES BY STAGE:

Awareness Stage:
- Focus on learning, not buying
- Low commitment language
- Examples: "Learn More," "See How It Works," "Read the Guide"

Consideration Stage:
- Focus on evaluation
- Benefit-oriented language
- Examples: "Compare Features," "Calculate ROI," "See Pricing"

Decision Stage:
- Clear action verbs
- Remove ambiguity
- Examples: "Start Free Trial," "Schedule Demo," "Get Started"

CTA FORMULAS:

1. Verb + Benefit
   "Get [benefit]" → "Get Real-Time Visibility"

2. Verb + Time
   "Start [timeframe]" → "Start in 5 Minutes"

3. Verb + Outcome
   "Reduce [problem]" → "Reduce Stockouts by 50%"

4. Question Format
   "Want [benefit]?" → "Want to Save 10 Hours/Week?"

5. First-Person
   "[Verb] My [thing]" → "Show Me My Custom Demo"

OUTPUT:
Provide 5 CTA variations optimized for {{stage}} stage on {{channel}},
along with brief rationale for each.
```

## Example Output

```
CONTEXT: Demo request on landing page
STAGE: Consideration
CHANNEL: Landing page

1. "See Acme in Action"
   Rationale: Low-commitment, curiosity-driven for consideration stage

2. "Get Your Custom Demo"
   Rationale: First-person, emphasizes personalization

3. "Calculate Your Time Savings"
   Rationale: ROI-focused, addresses "is this worth my time?" concern

4. "Watch a 3-Minute Demo"
   Rationale: Specific time commitment reduces friction

5. "Compare to Your Current Setup"
   Rationale: Positions against status quo, evaluation-friendly
```

## Button Copy Guidelines by Channel

| Channel | Best Practices | Examples |
|---------|---------------|----------|
| Email | Action-oriented, specific | "Read the Case Study," "Book Your Spot" |
| Landing Page | First-person often wins | "Start My Free Trial," "Show Me How" |
| Ads | Short, punchy | "Learn More," "Get Started," "See Pricing" |
| Social | Conversational | "Check it out," "Tell me more," "Save this" |

## Testing Checklist

- [ ] Test first-person vs. second-person
- [ ] Test specificity ("Get Demo" vs. "Get 15-Minute Demo")
- [ ] Test urgency ("Start Now" vs. "Start Free")
- [ ] Test benefit vs. action focus
- [ ] Test button color and placement separately from copy
