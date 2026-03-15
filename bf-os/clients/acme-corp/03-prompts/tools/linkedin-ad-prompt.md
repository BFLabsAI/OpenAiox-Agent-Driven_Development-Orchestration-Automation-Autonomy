# LinkedIn Ad Copy Prompt Template

## Purpose
Generate LinkedIn ad copy for sponsored content, message ads, and dynamic ads.

## Input Variables

```yaml
ad_format: [sponsored-content|message-ad|dynamic-ad|carousel]
campaign_objective: [awareness|consideration|conversion]
audience_persona: string  # e.g., "operations-director-manufacturing"
offer_type: [ebook|webinar|demo|case-study|free-trial]
key_message: string  # Primary value proposition
```

## Prompt Template

```
Create LinkedIn ad copy for Acme Corporation with the following parameters:

AD FORMAT: {{ad_format}}
CAMPAIGN OBJECTIVE: {{campaign_objective}}
TARGET PERSONA: {{audience_persona}}
OFFER: {{offer_type}}
KEY MESSAGE: {{key_message}}

AD-SPECIFIC REQUIREMENTS:

For SPONSORED CONTENT:
- Intro text: 150-200 characters (above image)
- Headline: 70-100 characters (below image)
- Description: 40-60 characters (optional, below headline)
- CTA button: Choose from LinkedIn's standard options

For MESSAGE ADS (InMail):
- Subject: 60 characters max
- Body: 500-800 characters
- Personalization: Use {{first_name}} and {{company}}
- Include one clear CTA link

For DYNAMIC ADS:
- Headline: 50 characters max
- Description: 70 characters max
- CTA: 20 characters max

ACME BRAND GUIDELINES:
- Lead with the operational pain point
- Use specific metrics when possible
- Avoid generic B2B buzzwords
- Position as mid-market friendly (not enterprise-only)

OUTPUT:
Provide 3 variations (A/B/C) with different angles:
- A: Problem-focused
- B: Solution/outcome-focused
- C: Social proof-focused
```

## Example Output (Sponsored Content)

**Variation A - Problem-Focused:**
```
Intro: Operations directors: How many hours did you spend compiling reports this week? If it's more than you'd like to admit, you're not alone. 73% of ops leaders say manual reporting is their #1 time sink.

Headline: Get Your Mondays Back

Description: Real-time supply chain dashboards

CTA: Learn More
```

**Variation B - Outcome-Focused:**
```
Intro: Imagine starting your week knowing exactly what's happening across your entire supply chain—without opening a single spreadsheet. That's what 500+ mid-market companies experience with Acme.

Headline: Real-Time Supply Chain Visibility

Description: See everything. Miss nothing.

CTA: Get Started
```

**Variation C - Social Proof-Focused:**
```
Intro: "We cut our reporting time by 80% in the first month." — Jennifer W., Operations Director at TechFlow. See why mid-market ops leaders are switching to Acme.

Headline: Trusted by 500+ Operations Teams

Description: Join companies saving 12+ hours/week

CTA: See Case Studies
```

## LinkedIn Campaign Best Practices

- **Audience size:** Target 50K-500K for optimal delivery
- **Bid strategy:** Start with manual CPC, optimize based on CTR
- **Creative refresh:** Update every 4-6 weeks to prevent fatigue
- **Landing page:** Match ad message to landing page headline
- **Conversion tracking:** Install Insight Tag for retargeting
