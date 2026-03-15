# iTarget API Edge Functions

Supabase Edge Functions for integrating with the iTarget API.

## Functions

### 1. itarget-automations
Fetches and syncs events from iTarget API to the database.

**Endpoint:** `/functions/v1/itarget-automations`
**Method:** `GET`

### 2. itarget-my-subscriptions
Fetches user subscriptions from iTarget API.

**Endpoint:** `/functions/v1/itarget-my-subscriptions`
**Method:** `POST` or `GET`
**Parameters:**
- `person_id` (required): User's person ID

### 3. itarget-payment-methods
Gets available payment methods for pending subscriptions.

**Endpoint:** `/functions/v1/itarget-payment-methods`
**Method:** `POST` or `GET`
**Parameters:**
- `person_id` (required): User's person ID
- `account_receive_ids` (optional): Array of account receive IDs

### 4. itarget-subscribe
Subscribes a user to an event.

**Endpoint:** `/functions/v1/itarget-subscribe`
**Method:** `POST`
**Parameters:**
- `person_id` (required): User's person ID
- `payment_plan_id` (required): Event's payment plan ID
- `include_annuities` (optional): Include membership fees
- `origin_inscription` (optional): Origin, defaults to 5

### 5. itarget-cancel-subscription
Cancels a user subscription.

**Endpoint:** `/functions/v1/itarget-cancel-subscription`
**Method:** `POST`
**Parameters:**
- `person_id` (required): User's person ID
- `subscription_id` (required): Subscription ID to cancel

## Database Tables

- `users_itarget_api`: User data with access tokens
- `events_itarget_api`: Synced events from iTarget
- `subscriptions_itarget_api`: User subscriptions

## Deployment

Each function can be deployed using the Supabase CLI:

```bash
supabase functions deploy <function-name>
```

All functions have JWT verification disabled for agent access.
