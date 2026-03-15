# iTarget AI Agent - Use Case & Workflow Design

## Overview

The AI agent helps users discover events and manage their subscriptions in the iTarget platform. To minimize API calls and ensure fast responses, we use a **"Sync Once, Query Many"** pattern.

---

## Architecture Pattern

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          AI AGENT WORKFLOW                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────┐                                                    │
│  │  1. SYNC PHASE  │  ← One API call, populates database               │
│  │  (if needed)    │                                                    │
│  └────────┬────────┘                                                    │
│           │                                                             │
│           ▼                                                             │
│  ┌─────────────────┐                                                    │
│  │  2. QUERY PHASE │  ← All reads from database (fast, no API calls)   │
│  │  (always)       │                                                    │
│  └─────────────────┘                                                    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Sync (API → Database)

### When to Sync?

| Trigger | Description |
|---------|-------------|
| **First interaction** | Database is empty, sync required |
| **Data stale** | Last sync > 15 minutes ago |
| **User request** | User explicitly asks to "refresh" |
| **After action** | After subscription/cancellation |

### New Edge Function: `itarget-full-sync`

**Endpoint:** `POST /functions/v1/itarget-full-sync`

**Request Body:**
```json
{
  "person_id": 15142
}
```

**What it does:**

```
┌─────────────────────────────────────────────────────────────┐
│  itarget-full-sync                                          │
├─────────────────────────────────────────────────────────────┤
│  1. Fetch user's access_token from users_itarget_api       │
│                                                             │
│  2. PARALLEL CALLS to iTarget API:                          │
│     ├─ GET /automations → events_itarget_api (upsert)      │
│     └─ GET /my-subscription → subscriptions_itarget_api     │
│                                                             │
│  3. Update last_sync timestamp for user                    │
│                                                             │
│  4. Return summary:                                         │
│     - events_count                                          │
│     - subscriptions_count                                   │
│     - last_sync                                             │
└─────────────────────────────────────────────────────────────┘
```

**Response:**
```json
{
  "success": true,
  "data": {
    "events_count": 45,
    "subscriptions_count": 3,
    "last_sync": "2025-01-30T19:30:00Z",
    "duration_ms": 1234
  }
}
```

---

## Phase 2: Query (Database Only)

Once synced, all agent operations read from Supabase database:

| Agent Query | Database Table | SQL (simplified) |
|-------------|---------------|------------------|
| "Show available events" | `events_itarget_api` | `SELECT * FROM events_itarget_api` |
| "My subscriptions" | `subscriptions_itarget_api` | `SELECT * FROM subscriptions_itarget_api WHERE person_id = ?` |
| "Pending payments" | `subscriptions_itarget_api` | `SELECT * FROM subscriptions_itarget_api WHERE account_receive_status = 1` |
| "Event details" | `events_itarget_api` | `SELECT * FROM events_itarget_api WHERE id = ?` |
| "Find by category" | `events_itarget_api` | `SELECT * FROM events_itarget_api WHERE category = ?` |

---

## Agent Tool Definitions (n8n)

### Tool 1: `sync_user_data`

**Purpose:** Fetch latest data from iTarget API and store in database

**Parameters:**
```json
{
  "person_id": {
    "type": "number",
    "required": true,
    "description": "User's person_id from iTarget"
  }
}
```

**Implementation (n8n):**
```
1. HTTP Request (POST)
   - URL: {{SUPABASE_URL}}/functions/v1/itarget-full-sync
   - Headers:
     - Authorization: Bearer {{SUPABASE_ANON_KEY}}
   - Body: { "person_id": {{$json.person_id}} }

2. IF (check success)
   - True: Return sync summary
   - False: Return error
```

**Use when:**
- First interaction with user
- Data is stale (> 15 min old)
- User explicitly refreshes

---

### Tool 2: `get_events`

**Purpose:** List available events from database

**Parameters:**
```json
{
  "category": {
    "type": "string",
    "required": false,
    "description": "Filter by category (ANUIDADE, CURSOS AO VIVO, etc.)"
  },
  "limit": {
    "type": "number",
    "required": false,
    "default": 50
  }
}
```

**SQL Query:**
```sql
SELECT
  id,
  title,
  description,
  category,
  amount,
  associated_amount,
  vacancies,
  start_date,
  end_date
FROM events_itarget_api
WHERE 1=1
  AND (CASE WHEN $1 IS NULL THEN 1 ELSE category = $1 END)
ORDER BY created_at DESC
LIMIT $2;
```

**Use when:**
- User asks "what events are available?"
- User wants to browse courses/annuities
- User asks "show me [category] events"

---

### Tool 3: `get_my_subscriptions`

**Purpose:** Get user's subscriptions from database

**Parameters:**
```json
{
  "person_id": {
    "type": "number",
    "required": true
  },
  "status": {
    "type": "number",
    "required": false,
    "description": "Filter by status (1=Pending, 2=Paid, 3=Cancelled)"
  }
}
```

**SQL Query:**
```sql
SELECT
  id,
  person_id,
  title,
  subscription_type,
  status,
  amount,
  due_date,
  cart_url,
  link_receipt,
  is_cancelable,
  account_receive_status
FROM subscriptions_itarget_api
WHERE person_id = $1
  AND (CASE WHEN $2 IS NULL THEN 1 ELSE status = $2 END)
ORDER BY created_at DESC;
```

**Use when:**
- User asks "my subscriptions"
- User asks "what do I have pending?"
- User wants payment links

---

### Tool 4: `get_pending_payments`

**Purpose:** Get user's pending subscriptions with payment links

**Parameters:**
```json
{
  "person_id": {
    "type": "number",
    "required": true
  }
}
```

**SQL Query:**
```sql
SELECT
  id,
  title,
  amount,
  due_date,
  cart_url
FROM subscriptions_itarget_api
WHERE person_id = $1
  AND account_receive_status = 1  -- Pending
ORDER BY due_date ASC;
```

**Response Format:**
```json
{
  "pending_count": 2,
  "total_amount": 350.00,
  "payments": [
    {
      "id": 31685,
      "title": "Curso Eleições 2024",
      "amount": 200,
      "due_date": "2025-02-15",
      "cart_url": "https://demo.hub.itarget.com.br/..."
    }
  ]
}
```

**Use when:**
- User asks "what do I need to pay?"
- User asks "pending payments"
- User asks "payment links"

---

### Tool 5: `subscribe_to_event`

**Purpose:** Subscribe user to an event

**Parameters:**
```json
{
  "person_id": {
    "type": "number",
    "required": true
  },
  "activity_schedule_id": {
    "type": "number",
    "required": true,
    "description": "Event ID from events_itarget_api"
  },
  "include_annuity": {
    "type": "boolean",
    "required": false,
    "default": false
  }
}
```

**Implementation (n8n):**
```
1. HTTP Request (POST)
   - URL: {{SUPABASE_URL}}/functions/v1/itarget-subscribe
   - Body: {
       "person_id": {{$json.person_id}},
       "activity_schedule_id": {{$json.activity_schedule_id}},
       "include_annuity": {{$json.include_annuity}}
     }

2. IF (success)
   - Trigger sync_user_data (to refresh DB)
   - Return new subscription with cart_url

3. IF (error)
   - Return error message
```

**Use when:**
- User says "subscribe to [event]"
- User wants to enroll in a course

---

### Tool 6: `cancel_subscription`

**Purpose:** Cancel a subscription

**Parameters:**
```json
{
  "subscription_id": {
    "type": "number",
    "required": true
  }
}
```

**Implementation (n8n):**
```
1. HTTP Request (POST)
   - URL: {{SUPABASE_URL}}/api/subscriptions/cancel
   - Body: { "subscriptionId": {{$json.subscription_id}} }

2. IF (success)
   - Trigger sync_user_data (to refresh DB)
   - Return confirmation

3. IF (error)
   - Return error with reason
```

**Use when:**
- User says "cancel my subscription"
- User wants to unsubscribe

---

## Complete Agent Flow Example

### User: "Quais eventos disponíveis?"

```
┌─────────────────────────────────────────────────────────────┐
│  AGENT                                                      │
├─────────────────────────────────────────────────────────────┤
│  1. Check: Is data synced?                                  │
│     → No (first interaction)                                │
│                                                             │
│  2. Call: sync_user_data(person_id)                         │
│     → Stores events + subscriptions in DB                   │
│                                                             │
│  3. Call: get_events()                                      │
│     → Reads from DB (fast!)                                 │
│                                                             │
│  4. Format response:                                        │
│     "Encontrei 45 eventos disponíveis:"                     │
│     - List by category...                                   │
└─────────────────────────────────────────────────────────────┘
```

### User: "Tenho pagamentos pendentes?"

```
┌─────────────────────────────────────────────────────────────┐
│  AGENT                                                      │
├─────────────────────────────────────────────────────────────┤
│  1. Check: Is data synced?                                  │
│     → Yes (10 min ago, still fresh)                         │
│                                                             │
│  2. Call: get_pending_payments(person_id)                   │
│     → Reads from DB (no API call!)                          │
│                                                             │
│  3. Format response:                                        │
│     "Você tem 2 pagamentos pendentes: R$ 350,00"           │
│     - Curso Eleições: R$ 200 [Pagar]                       │
│     - Anuidade 2025: R$ 150 [Pagar]                        │
└─────────────────────────────────────────────────────────────┘
```

### User: "Me inscrever no curso de eleições"

```
┌─────────────────────────────────────────────────────────────┐
│  AGENT                                                      │
├─────────────────────────────────────────────────────────────┤
│  1. Parse intent: subscribe to event                        │
│                                                             │
│  2. Find event: get_events() → match "eleições"            │
│     → Found: activity_schedule_id = 123                     │
│                                                             │
│  3. Call: subscribe_to_event(person_id, 123)               │
│     → Creates subscription in iTarget                       │
│     → Returns cart_url                                      │
│                                                             │
│  4. Auto-call: sync_user_data(person_id)                   │
│     → Refreshes DB with new subscription                    │
│                                                             │
│  5. Format response:                                        │
│     "Inscrição criada! Use este link para pagar:"          │
│     [cart_url]                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## n8n Workflow Implementation

### Main Agent Workflow

```yaml
workflow: iTarget AI Agent
trigger: Webhook (POST /agent/chat)

nodes:
  1. Webhook Trigger
     - Receives: { message, person_id }

  2. AI Agent (OpenAI)
     - System Prompt: (see below)
     - Tools:
       • sync_user_data
       • get_events
       • get_my_subscriptions
       • get_pending_payments
       • subscribe_to_event
       • cancel_subscription

  3. Webhook Response
     - Returns AI response
```

### System Prompt for AI Agent

```
You are an iTarget assistant helping users discover events and manage subscriptions.

CONTEXT:
- You have access to event catalog and user subscriptions
- Always check if data is synced before querying
- After any action (subscribe/cancel), trigger sync to refresh data
- Be concise and helpful

AVAILABLE TOOLS:
1. sync_user_data(person_id) - Fetch latest data from API (call if data is stale)
2. get_events(category, limit) - List available events
3. get_my_subscriptions(person_id, status) - Get user's subscriptions
4. get_pending_payments(person_id) - Get pending payments with links
5. subscribe_to_event(person_id, activity_schedule_id) - Subscribe to event
6. cancel_subscription(subscription_id) - Cancel a subscription

RULES:
- Always format currency as R$ X.XXX,XX
- Provide payment links when relevant
- Ask for clarification if event name is ambiguous
- Warn if user has pending payments before new subscription

RESPONSE LANGUAGE: Portuguese (Brazil)
```

---

## Cache Invalidation Strategy

| Condition | Action |
|-----------|--------|
| Time elapsed > 15 min | Sync on next query |
| After subscribe action | Immediate sync |
| After cancel action | Immediate sync |
| User explicitly refreshes | Immediate sync |
| Database is empty | Sync on first query |

---

## Error Handling

| Error | Handling |
|-------|----------|
| Sync fails (API down) | Use cached data with warning |
| Subscribe fails (409 duplicate) | Check existing subscriptions |
| Subscribe fails (payment) | Return cart_url for retry |
| Cancel fails (not cancelable) | Explain why to user |
| Database query fails | Return friendly error |

---

## Environment Variables

```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# iTarget
ITARGET_TOKEN=MTU=

# AI Agent
OPENAI_API_KEY=your-openai-key
AGENT_MODEL=gpt-4o

# Cache settings
SYNC_TTL_MINUTES=15
```

---

## Performance Metrics

| Metric | Target |
|--------|--------|
| Sync duration | < 2 seconds |
| Query from DB | < 100ms |
| Total agent response | < 3 seconds |
| API calls per conversation | 1-2 (sync + action) |

---

## Next Steps

### To Implement:
1. [ ] Create `itarget-full-sync` Edge Function
2. [ ] Add `last_sync` column to `users_itarget_api`
3. [ ] Build n8n workflow with AI Agent
4. [ ] Test agent with real users
5. [ ] Monitor and optimize performance

### Files to Create:
- `edge-functions/itarget-full-sync/index.ts` - New sync function
- `n8n-workflows/itarget-agent.json` - n8n workflow definition
