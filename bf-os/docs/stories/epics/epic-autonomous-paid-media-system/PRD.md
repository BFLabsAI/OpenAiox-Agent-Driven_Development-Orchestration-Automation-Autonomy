# PRD: Autonomous Paid Media Operating System (APMS)

## 1. Product Vision
APMS is the operating layer for paid media teams to plan, launch, monitor, and optimize Meta campaigns through a unified interface and chat-native command model.

## 2. Users
- DG CMO
- Paid Media Lead
- Marketing Ops Planner
- Analytics Dashboard Lead
- Founder/Executive reviewer

## 3. Core Jobs To Be Done
1. "As an operator, I need instant account context so I stop wasting time navigating account trees."
2. "As a media buyer, I need quick campaign drafting and controlled activation."
3. "As leadership, I need reliable weekly KPI and risk reporting without manual assembly."
4. "As a planner, I need creative inventory + status + deployment history in one place."

## 4. Functional Requirements
### FR-1 Entity Catalog
- Sync and store businesses, ad accounts, pages, pixels
- Expose freshness metadata and last sync status
- Allow context pinning per workspace/session

### FR-2 Campaign Operations
- List campaign/adset/ad hierarchy by selected account
- Create publish-ready drafts from config templates
- Pause/resume with action confirmation and audit events

### FR-3 Creative Management
- Upload assets with metadata and tags
- Version creative bundles and map them to campaigns
- Validate basic constraints (file type/size/ratio where applicable)

### FR-4 Reporting and Diagnostics
- Summary, campaign, adset, ad-level metrics
- Trend views and benchmark comparison
- Daily and weekly scheduled report generation

### FR-5 Chat Operator Interface
- Accept natural-language requests (e.g. "pause campaign X", "show ROAS last 7 days")
- Resolve intent to API operations with required confirmations
- Return structured responses and links to relevant entities

### FR-6 Governance and Audit
- Persist action logs with actor, timestamp, target entity, result
- Support approval gates for spend-impacting actions
- Store secret references only, never raw secrets in docs

## 5. Non-Functional Requirements
- Availability target for local control plane: 99% during operating hours
- Typical read latency under 1s for DB-backed entity queries
- API retries and rate-limit handling for Meta calls
- Clear failure states and operator remediation instructions

## 6. Constraints
- v1 constrained to Meta Ads
- Brownfield integration with existing scripts and folder structure
- Keep deployment simple for local/SMB operations

## 7. Milestones
- M1: Planning artifacts complete (PRD + Architecture + stories)
- M2: Data/API foundation complete
- M3: Frontend + Chat operator surface complete
- M4: Reporting + governance + QA complete
