# Changelog

All notable changes to the iTarget Middleware API project will be documented in this file.

## [Unreleased]

### Changed
- **itarget-cancel-subscription Edge Function (v4)**
  - Added validation to check `is_cancelable` field before calling iTarget API
  - Added validation to check if subscription is already cancelled (`status === 3`)
  - Made `personId`/`person_id` parameter optional - now fetched from subscription record if not provided
  - Accept both camelCase (`subscriptionId`, `personId`, `annuityCancellation`) and underscore (`subscription_id`, `person_id`, `annuity_cancellation`) parameter names
  - Added 10-second timeout for iTarget API fetch using AbortController
  - Improved error messages and HTTP status codes
  - Function now responds immediately (400) for non-cancelable or already-cancelled subscriptions instead of timing out

### Fixed
- **Timeout Issue**: Edge Function was returning 500 errors with 17+ second execution time when attempting to cancel non-cancelable subscriptions. Now validates subscription state before making API call.
- **API Payload**: Sending correct `subscriptionIds` (plural array) instead of `subscriptionId` (singular) to iTarget API unsubscribe endpoint.

### Updated
- **OpenAPI Documentation** (`openapi.yaml`)
  - Added `/itarget-cancel-subscription` Edge Function endpoint documentation
  - Added `UnsubscribeEdgeFunctionRequest` schema with both camelCase and underscore naming conventions
  - Added `UnsubscribeEdgeFunctionResponse` schema
  - Documented optional `personId`/`person_id` parameter behavior

## [1.0.0] - 2025-01-XX

### Added
- Initial release of iTarget Middleware API
- Authentication endpoint (`/api/auth/persons/automation`)
- Events catalog endpoint (`/api/store/offers/automation`)
- User subscriptions endpoint (`/api/subscription/persons/my-subscription`)
- Subscription creation endpoint (`/api/subscription/persons/subscribe`)
- Payment methods endpoint (`/api/subscription/payments/methods`)
- Subscription cancellation endpoint (`/api/subscription/persons/unsubscribe`)
- Full sync Edge Function (`itarget-full-sync`)
- Cancel subscription Edge Function (`itarget-cancel-subscription`)
- Next.js Dashboard with event listing and subscription management
- OpenAPI 3.0 specification

---

## Format

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) format.

## Versioning

This project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

- **MAJOR**: Incompatible API changes
- **MINOR**: Backwards-compatible functionality additions
- **PATCH**: Backwards-compatible bug fixes
