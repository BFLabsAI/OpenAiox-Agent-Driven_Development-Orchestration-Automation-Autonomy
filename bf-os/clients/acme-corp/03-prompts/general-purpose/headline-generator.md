# Headline Generator - General Purpose

## Purpose
Generate compelling headlines for various marketing materials (ads, landing pages, emails, social posts).

## Input Variables

```yaml
context: string  # Product/service being promoted
audience: string  # Who it's for
tone: [urgent|curiosity|benefit|question|how-to]
format: [short|long|question|numbered-list]
count: number  # How many variations to generate
```

## Prompt Template

```
Generate {{count}} headline variations for the following:

CONTEXT: {{context}}
TARGET AUDIENCE: {{audience}}
DESIRED TONE: {{tone}}
FORMAT: {{format}}

HEADLINE FORMULAS TO USE:

1. The "How To" Formula
   "How to [achieve desired outcome] without [common objection]"

2. The List Formula
   "[Number] ways to [achieve outcome] in [timeframe]"

3. The Question Formula
   "Are you [undesirable state]? Here's how to [desired state]"

4. The Urgency Formula
   "[Time-sensitive warning]: [What will happen] if you don't [action]"

5. The Benefit Formula
   "[Specific benefit]—even if [common objection]"

6. The Curiosity Gap
   "[Surprising statement]. Here's what that means for [audience]"

CONSTRAINTS:
- Keep under 15 words for short format
- Under 25 words for long format
- Use power words: proven, effortless, instant, exclusive, guaranteed
- Avoid: "amazing," "incredible," "revolutionary" (overused)

OUTPUT:
Provide {{count}} headlines with brief notes on which formula each uses.
```

## Example Output

```
1. "How to Cut Reporting Time by 80% Without Hiring More Staff"
   (Formula: How To)

2. "5 Supply Chain Visibility Mistakes Costing You $50K+ Per Year"
   (Formula: List + Curiosity Gap)

3. "Still Compiling Reports Manually? There's a Better Way"
   (Formula: Question)

4. "Last Chance: See Your Supply Chain in Real-Time Before Q2 Planning"
   (Formula: Urgency)

5. "Real-Time Inventory Tracking—Even If You Use 4 Different Systems"
   (Formula: Benefit)
```

## Testing Recommendations

- A/B test 2-3 variations per campaign
- Track CTR for ads, open rates for emails
- Refresh headlines every 4-6 weeks
- Document winning formulas for future use
