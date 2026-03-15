# Google Ads Management Runbook

## Scope
- Skill: [`google-ads`](/Users/brunofalcao/Desktop/Aplicações/AIOS%20BF-HUB/BF-OS/.agents/skills/google-ads/SKILL.md)
- Audience: operator, media buyer, campaign reviewer
- Coverage:
  - Google Search campaign planning
  - Responsive Search Ads (RSA) copywriting
  - Display ad copywriting
  - Performance Max asset planning
  - keyword and negative keyword structuring
  - bidding strategy recommendation
  - asset and extension planning
  - Quality Score improvement guidance

## Intent
Use this runbook when the goal is to plan, review, or operate Google Ads campaigns with AI assistance.

This skill is optimized for:
- campaign structure definition
- keyword grouping by intent
- ad copy creation under platform limits
- asset package preparation
- account operation guidance through browser or API-backed workflows

## Preconditions
Set these before asking for campaign creation or account operation:

1. Campaign context is available:
- product or service
- target audience
- geo and language
- primary objective
- budget range
- landing page URL
- main competitors
- unique selling points

2. Access path is defined:
- browser access with human authentication
- or API access with valid credentials already configured

3. Publication guardrails are clear:
- final URL approved
- conversion goal defined
- billing owner known
- publishing authority confirmed

## Supported Deliverables
The skill can produce these outputs without direct account access:

- campaign architecture
- ad group architecture
- keyword lists by match type
- negative keyword lists
- standard search ad copy
- RSA packages with `15` headlines and `4` descriptions
- display ad copy
- Performance Max asset packages
- sitelinks, callouts, and structured snippets
- bidding recommendations
- landing page alignment checklist

The skill can also support account review work when access exists:

- campaign restructuring
- keyword relevance review
- RSA refreshes
- negative keyword expansion
- asset coverage review
- Quality Score improvement recommendations

## Access Modes

## 1. Browser Mode
Use this mode for assisted operation in the Google Ads UI.

### Required Inputs
- account to access
- `Customer ID`
- operator available to complete login
- approval for any 2FA challenge

### Typical Uses
- inspect existing campaigns
- create campaigns manually through UI
- validate current settings
- review extensions and assets
- confirm budget and targeting before launch

### Constraints
- login must be completed by the human operator
- 2FA cannot be bypassed
- execution speed is lower than API-based workflows
- permissions are limited to the signed-in account role

## 2. API Mode
Use this mode for structured automation or repeatable workflows.

### Required Inputs
- `customer_id`
- `login_customer_id` when using MCC
- valid API credentials already configured in the environment
- confirmation that the target account is authorized for the workflow

### Typical Uses
- programmatic account reads
- repeatable campaign generation workflows
- multi-account operations
- internal system integrations

### Constraints
- this skill does not bootstrap Google Ads API access by itself
- credentials and permissions must already exist
- policy and quota limits still apply

## Operational Workflows

## Workflow 1. Plan Without Account Access
Use this when no Google Ads access is available yet.

### Inputs
- product or service
- target audience
- campaign objective
- landing page URL
- budget
- competitors
- offer differentiators

### Outputs
- campaign structure
- ad groups
- keywords
- negatives
- ad copy
- extensions
- bidding recommendation

### Success Criteria
- each ad group targets a single intent cluster
- primary keyword appears in core ad copy
- negatives cover informational and irrelevant traffic
- landing page promise matches ad promise

## Workflow 2. Plan Then Publish Via Browser
Use this when the campaign will be prepared first and published through the Google Ads UI.

### Steps
1. Define campaign inputs and goals.
2. Generate structure, keywords, negatives, and ads.
3. Open Google Ads in browser mode.
4. Human operator authenticates.
5. Publish or configure the campaign in the UI.
6. Validate targeting, budget, conversion action, and final URLs before activation.

### Stop Conditions
Block publication if any of these are unresolved:
- final URL is missing or incorrect
- conversion action is undefined
- billing owner is unknown
- target geo or language is ambiguous
- ad copy promise conflicts with landing page content

## Workflow 3. Review Existing Account State
Use this when access already exists and the goal is optimization.

### Review Areas
- keyword-to-ad relevance
- duplicate or weak RSA headlines
- missing negatives
- weak extensions
- inconsistent ad group intent
- landing page mismatch
- bidding strategy misalignment with objective

### Typical Outputs
- revised keyword map
- revised negatives
- refreshed RSA set
- extension pack
- prioritized optimization backlog

## Copy Rules Enforced By This Skill

## Search Ads
- include the main keyword in `Headline 1` when practical
- keep headlines within `30` characters
- keep descriptions within `90` characters
- avoid repeating the same phrase across assets
- use clear CTA language
- use urgency only when truthful

## Responsive Search Ads
- provide exactly `15` headlines
- provide exactly `4` descriptions
- include multiple keyword-bearing headlines
- avoid semantic duplication
- pin only when there is a real control requirement

## Display Ads
- write simpler language than search ads
- lead with pain point, aspiration, or benefit
- align CTA with user awareness stage

## Performance Max
- prepare a full asset package, not just ad copy
- separate asset groups by product or service line
- ensure assets align with audience signal and landing destination

## Extension Coverage
Recommend preparing these assets for launch readiness:

- `4-8` sitelinks
- `4-6` callouts
- `1` structured snippet set with `3+` values
- call extension when phone handling exists
- price extension when pricing is public and stable
- image extensions when creatives are available

## Quality Score Review Areas
Assess campaign quality across:

1. Expected CTR
- stronger headlines
- clearer CTA
- tighter keyword targeting

2. Ad Relevance
- one intent per ad group
- keyword mirrored in the ad
- message aligned to search intent

3. Landing Page Experience
- matching headline and promise
- mobile-ready experience
- visible CTA above the fold
- relevant content for the query

## Information Required For High-Quality Output
For strong campaign planning, provide:

- product or service
- target audience
- country, region, or city targeting
- language
- campaign goal
- budget
- landing page
- competitors
- proof points
- offer constraints

For account access or operation, also provide:

- chosen access mode
- `Customer ID`
- MCC context if applicable
- operator availability for authentication

## Security Notes
- do not send passwords in plain text
- do not share 2FA codes as persistent credentials
- prefer interactive login in browser mode
- use API mode only when credentials are already provisioned
- validate billing, conversion, and URL ownership before publication

## Non-Goals
This skill does not guarantee:

- automatic login to Google accounts
- bypass of authentication controls
- live metric retrieval without account access
- campaign publication without platform permissions
- API enablement from scratch without prior setup

## Recommended Invocation Patterns
Use prompts like:

- `Monte uma campanha de search para [produto] com foco em [objetivo].`
- `Crie keywords, negativos e RSA para [oferta].`
- `Revise esta campanha e proponha melhorias de Quality Score.`
- `Abra o Google Ads para eu autenticar e seguimos pela interface.`
- `Tenho acesso por API; vou te passar customer_id e login_customer_id.`

## Summary
This skill is best treated as a Google Ads planning and assisted-operations layer.

Use browser mode for guided human-authenticated account work.

Use API mode only when technical access already exists.

Without account access, the skill still provides full campaign planning value: structure, keywords, negatives, ads, extensions, and bidding guidance.
