# Story: Uazapi Client and Auth Contract Implementation

## Story ID
STORY-CGM-002.1

## Epic
EPIC-CGM-002

## Status
Done

## Scope
- Build typed Uazapi HTTP client module
- Implement auth/header strategy and request signing requirements
- Standardize error model for 4xx/5xx/429 with retry hints

## Acceptance Criteria
1. Client supports base URL template `https://{subdomain}.uazapi.com`.
2. Auth headers/tokens are loaded from secrets/env only.
3. 429 responses expose `retry_after` and map to retryable error class.
4. 401/403 map to non-retryable auth/permission error classes.
5. Unit tests cover auth and error mapping behavior.
