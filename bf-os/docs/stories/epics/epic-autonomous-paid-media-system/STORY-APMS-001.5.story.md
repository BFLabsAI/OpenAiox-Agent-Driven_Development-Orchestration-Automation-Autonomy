# Story: Chat Operator Interface

## Story ID
STORY-APMS-001.5

## Status
Done

## Objective
Implement chat-based operational commands for campaign actions and report requests.

## Acceptance Criteria
- [x] Chat intents mapped to backend actions
- [x] Sensitive actions require confirmation flow
- [x] Responses include clear action result and entity references
- [x] Audit entries created for chat-triggered actions

## Progress Notes
- Added `/operator/command` endpoint with mapped intents for list/sync/report/campaign controls.
- Enforced explicit confirmation phrases for pause/resume actions.
- Chat-triggered action paths persist audit entries through action logging layer.
