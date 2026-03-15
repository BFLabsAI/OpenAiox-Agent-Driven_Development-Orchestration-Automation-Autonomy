# Story: Uazapi Instance Lifecycle and Readiness Orchestration

## Story ID
STORY-CGM-002.2

## Epic
EPIC-CGM-002

## Status
Done

## Scope
- Integrate `/instance/init`, `/instance/connect`, `/instance/status`, `/instance/disconnect`
- Add service readiness checks before dispatch

## Acceptance Criteria
1. System can initialize and connect a staging instance through API.
2. Dispatch operations are blocked when instance status is not connected.
3. Readiness endpoint reports gateway connection state with reason codes.
4. Disconnect flow is supported for controlled failover/recovery.
5. Integration tests validate lifecycle transitions.
