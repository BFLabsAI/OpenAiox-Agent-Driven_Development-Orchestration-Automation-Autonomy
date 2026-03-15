# Story: Operational Reporting for Internal and Client Views

## Story ID
STORY-CGM-001.5

## Epic
Intelligent Client Group Management

## Status
Done

## User Story
As leadership and account management,
I want reliable operational reports,
so that execution quality, bottlenecks, and next steps are visible.

## Scope
- Internal metrics: backlog, response/execution times, overdue tasks
- Client weekly summary: delivered, pending, next steps
- Export/API endpoints for report retrieval

## Acceptance Criteria
1. Internal report endpoint returns required KPI set by client/owner/time period.
2. Client weekly summary is generated in standardized format.
3. Metrics calculations use task event history as source of truth.
4. Reports are reproducible for the same time window.
5. Failed report runs are logged with retry metadata.
6. Tests cover KPI computation and summary rendering.

## Deliverables
- Reporting service + queries
- Weekly report generator job
- Internal/client report endpoints
- Tests for metrics correctness
