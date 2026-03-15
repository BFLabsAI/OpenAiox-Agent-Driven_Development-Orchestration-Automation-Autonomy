# Story: Security and Secrets Hardening for Gateway Runtime

## Story ID
STORY-CGM-002.8

## Epic
EPIC-CGM-002

## Status
Draft

## Scope
- Remove plain env token dependence where possible; use secret manager integration
- Implement secret rotation playbook and runtime reload behavior
- Enforce least-privilege and audit logging for sensitive operations

## Acceptance Criteria
1. Gateway and Discord secrets are sourced from approved secret provider in production.
2. Secret rotation can be executed without data loss or stuck worker state.
3. Sensitive fields are masked in logs and error payloads.
4. Security checklist and threat model are updated and approved.
5. Security-focused regression tests pass.
