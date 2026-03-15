# Story: Outbound WhatsApp Dispatcher and Delivery Reconciliation

## Story ID
STORY-CGM-002.4

## Epic
EPIC-CGM-002

## Status
Draft

## Scope
- Implement outbound delivery via `/send/text` (and required media variants)
- Store gateway response metadata and reconcile delivery status
- Tie outbound messages to task events for full traceability

## Acceptance Criteria
1. Outbound task updates are sent through real Uazapi endpoints.
2. Gateway response IDs are stored and linked to task events.
3. Retry policy applies only to retryable classes (`429`, transient `5xx`, timeout).
4. Non-retryable gateway failures are surfaced to ops and dead-lettered.
5. Integration tests verify success, retry, and non-retry paths.
