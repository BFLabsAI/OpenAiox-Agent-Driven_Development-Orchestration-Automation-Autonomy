# HubSpot Email Prompt Template

## Purpose
Generate personalized email copy for HubSpot sequences and campaigns.

## Input Variables

```yaml
email_type: [nurture|announcement|follow-up|re-engagement]
audience: [prospects|customers|churned|partners]
segment: string  # e.g., "manufacturing-ops-directors"
tone: [professional|friendly|urgent|educational]
cta_goal: string  # e.g., "book demo", "download ebook", "upgrade plan"
```

## Prompt Template

```
Write a HubSpot marketing email for Acme Corporation with the following parameters:

EMAIL TYPE: {{email_type}}
TARGET AUDIENCE: {{audience}} - specifically {{segment}}
TONE: {{tone}}
PRIMARY CTA: {{cta_goal}}

GUIDELINES:
- Subject line: 40-50 characters, compelling but not clickbait
- Preview text: 80-120 characters that complements subject
- Opening: Acknowledge their role/challenge in 1-2 sentences
- Body: 2-3 short paragraphs max
- CTA button: Clear action-oriented text (2-4 words)
- P.S.: Optional but recommended for nurture emails

ACME-SPECIFIC CONTEXT:
- Supply chain management platform
- Target: Operations leaders at mid-market companies
- Key pain points: Manual reporting, stockouts, lack of visibility
- Key benefits: Real-time data, predictive alerts, easy integration

OUTPUT FORMAT:
Subject: [subject line]
Preview: [preview text]

[Email body]

[CTA button text]

P.S. [if applicable]
```

## Example Output

```
Subject: Your Monday reports don't have to take 3 hours
Preview: See how 500+ ops leaders reclaimed their Mondays with real-time dashboards

Hi {{contact.firstname}},

If you're like most operations directors we talk to, Monday mornings mean one thing: compiling reports from four different systems.

By the time you've pulled the data, cross-referenced the spreadsheets, and created something presentable, half your morning is gone.

What if you could see everything—in real time—in one dashboard?

[See It In Action]

Best,
[Sender Name]

P.S. Our customers save an average of 12 hours per week on reporting. See how →
```

## HubSpot-Specific Notes

- Use HubSpot personalization tokens: {{contact.firstname}}, {{company.name}}
- Set up A/B test for subject lines when possible
- Include UTM parameters in all links
- Set goal-based send time optimization
- Configure suppression lists to avoid over-mailing
