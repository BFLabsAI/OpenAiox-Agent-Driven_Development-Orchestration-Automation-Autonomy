# Story: Creative Pipeline and Approval Gates

## Story ID
STORY-APMS-001.6

## Status
Done

## Objective
Operationalize creative upload, validation, versioning, and approval before publish.

## Acceptance Criteria
- [x] Creative bundles versioned and linked to campaigns
- [x] Validation rules enforced pre-publish
- [x] Approval states tracked (draft/review/approved/rejected)
- [x] Asset lineage visible in UI and reports

## Implementation Notes (2026-02-22)
- Added creative linkage table `creative_campaign_links` and API lineage endpoint.
- Added pre-approve validation endpoint (`/creatives/validate`) and enforce-on-approve policy.
- Added creative linkage endpoint (`/creatives/link-campaign`) and operator command support.
- Added UI controls for validate/link/lineage and report snapshot coverage.
