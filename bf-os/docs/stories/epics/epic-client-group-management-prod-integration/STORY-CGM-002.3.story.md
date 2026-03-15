# Story: Webhook Registration, Verification, and Payload Normalization

## Story ID
STORY-CGM-002.3

## Epic
EPIC-CGM-002

## Status
In Progress

## Scope
- Integrate `/webhook` and `/globalwebhook` registration
- Validate webhook authenticity and anti-replay
- Map Uazapi payload variants to canonical inbound event schema

## Acceptance Criteria
1. Webhook registration/update is automated for target instance.
2. Incoming webhooks are rejected when verification fails.
3. Idempotency key is deterministically extracted from gateway payload.
4. Canonical mapping supports text/media/system event classes.
5. Mapping and verification tests cover malformed and duplicate payloads.
