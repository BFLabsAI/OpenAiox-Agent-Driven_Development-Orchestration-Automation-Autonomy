# Story: SLA Follow-up and Escalation Automation

## Story ID
STORY-CGM-001.3

## Epic
Intelligent Client Group Management

## Status
Done

## User Story
As an operations manager,
I want automated follow-up and escalation when tasks stall,
so that no demand dies without accountability.

## Scope
- Scheduler checks for no-response, overdue, and stale tasks
- Automated reminders with configurable cadence
- Escalation to owner after retry threshold

## Acceptance Criteria
1. Scheduler runs SLA checks on configurable interval.
2. Tasks with no internal response trigger follow-up messages.
3. Overdue tasks trigger escalation policy to owner.
4. Stale tasks (no updates) trigger reminder/escalation flow.
5. Follow-up and escalation events are audit-logged.
6. Tests cover threshold calculations and escalation routing.

## Deliverables
- SLA policy model and checker
- Follow-up job runner
- Escalation dispatcher
- Tests for deadline/stale/no-response paths
