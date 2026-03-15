# iTarget Middleware - Frontend & Documentation Plan

## Overview

This plan covers creating a **Next.js dashboard** and **OpenAPI/Swagger documentation** for the iTarget API middleware system.

**Current State:**
- Backend: Supabase Edge Functions (5 deployed), PostgreSQL (3 tables)
- No frontend exists
- No centralized API documentation
- Team-only access (no authentication needed for MVP)

**User Choices:**
- Framework: Next.js + React
- Docs: OpenAPI/Swagger
- Auth: None (MVP for team only)

---

## Part 1: Frontend Dashboard (Next.js + shadcn/ui)

### Project Structure

```
itarget-dashboard/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Dashboard home
│   ├── dashboard/
│   │   ├── page.tsx        # Main dashboard
│   │   ├── users/
│   │   │   └── page.tsx    # Users management
│   │   ├── events/
│   │   │   └── page.tsx    # Events catalog
│   │   ├── subscriptions/
│   │   │   └── page.tsx    # Subscriptions list
│   │   └── api-logs/
│   │       └── page.tsx    # API request logs
│   └── api/
│       └── docs/
│           └── route.ts    # OpenAPI spec endpoint
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── dashboard/
│   │   ├── stats-card.tsx
│   │   ├── recent-activity.tsx
│   │   └── revenue-chart.tsx
│   ├── users/
│   │   ├── users-table.tsx
│   │   └── user-detail-modal.tsx
│   ├── events/
│   │   ├── events-grid.tsx
│   │   └── event-card.tsx
│   ├── subscriptions/
│   │   ├── subscriptions-table.tsx
│   │   └── subscription-filters.tsx
│   └── api-logs/
│       ├── logs-table.tsx
│       └── log-detail-modal.tsx
├── lib/
│   ├── supabase.ts         # Supabase client
│   ├── api.ts              # API helper functions
│   └── types.ts            # TypeScript types
└── docs/
    └── openapi.yaml        # OpenAPI specification
```

### Dashboard Pages

#### 1. Home Dashboard (`/dashboard`)
**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│  iTarget Admin Dashboard                    Search │ Refresh│
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │ 1,234    │ │   45     │ │ R$ 45K   │ │   12     │      │
│  │  Users   │ │  Events  │ │ Revenue  │ │ Pending  │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
├─────────────────────────────────────────────────────────────┤
│  Revenue This Month                     │ Recent Activity   │
│  ┌─────────────────────────────────┐   │ • User X subscribed│
│  │         [Chart]                 │   │ • Payment pending  │
│  │                                 │   │ • New event added  │
│  └─────────────────────────────────┘   │                   │
├─────────────────────────────────────────────────────────────┤
│  Quick Actions:                                               │
│  [Sync Events] [Add User] [Export Report]                    │
└─────────────────────────────────────────────────────────────┘
```

**Key Components:**
- Stats Cards: Total users, active events, monthly revenue, pending payments
- Revenue Chart: Bar chart showing revenue by category (Anuidades, Cursos, Eventos)
- Recent Activity: Latest subscriptions, payments, cancellations

---

#### 2. Users Page (`/dashboard/users`)
**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│  Users                                         [Add User][+]│
├─────────────────────────────────────────────────────────────┤
│  Filter: [All▼] [Paid ▼] [In Debt ▼]      Search: [_______]│
├──────┬──────────────┬─────────────┬────────────┬───────────┤
│ ID   │ Name         │ Email       │ Status      │ Actions   │
├──────┼──────────────┼─────────────┼────────────┼───────────┤
│15142 │ TERESA PONTE │ t...@...    │ Q (Paid)    │[View][Edit]│
│15143 │ JOÃO SILVA   │ j...@...    │ D (Debt)    │[View][Edit]│
└──────┴──────────────┴─────────────┴────────────┴───────────┘
```

**Features:**
- Sortable columns (ID, Name, Email, Status, Created)
- Filter by financial status (Q=Paid, D=In Debt)
- Search by name, email, CPF, phone
- Click row to view user details with:
  - Profile info
  - All subscriptions
  - Payment history
  - Cart URLs for pending payments

---

#### 3. Events Page (`/dashboard/events`)
**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│  Events Catalog                                [Sync from API]│
├─────────────────────────────────────────────────────────────┤
│  Category: [All▼] [Anuidades▼] [Cursos▼] [Eventos▼]        │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐ ┌─────────────────┐ ┌──────────────┐ │
│  │ [Image]         │ │ [Image]         │ │ [Image]      │ │
│  │ ANUIDADE 2025   │ │ Curso Eleições  │ │ Evento X     │ │
│  │ R$ 150 (R$ 0)   │ │ R$ 500 (R$ 300) │ │ R$ 200       │ │
│  │ Vagas: 9999     │ │ Vagas: 5        │ │ Vagas: 20    │ │
│  │ [View Details]  │ │ [View Details]  │ │ [View Detail]│ │
│  └─────────────────┘ └─────────────────┘ └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

**Features:**
- Grid view with event images
- Show regular price vs member price
- Vacancies indicator (red if < 20)
- Filter by category
- Click for full event details

---

#### 4. Subscriptions Page (`/dashboard/subscriptions`)
**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│  Subscriptions                                 [Export CSV] │
├─────────────────────────────────────────────────────────────┤
│  Status: [All▼] [Pending ▼] [Paid ▼] [Cancelled ▼]        │
├────┬──────────┬─────────────┬────────┬─────────┬──────────┤
│ ID │ User     │ Event       │ Amount  │ Status  │ Actions  │
├────┼──────────┼─────────────┼────────┼─────────┼──────────┤
│31685│ TERESA   │ Curso X     │ R$ 200 │ Pending │[Pay][Cancel]│
│31686│ JOÃO     │ Anuidade    │ R$ 150 │ Paid    │[Receipt]│
└────┴──────────┴─────────────┴────────┴─────────┴──────────┘
```

**Features:**
- Filter by status (Pending=1, Paid=2, Cancelled=3)
- Show overdue indicators
- Direct links to cart_url for pending payments
- Link receipt for paid subscriptions
- Cancel action (if is_cancelable=true)

---

#### 5. API Logs Page (`/dashboard/api-logs`)
**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│  API Request Logs                                [Clear Logs]│
├─────────────────────────────────────────────────────────────┤
│  Endpoint: [All▼] [Automations▼] [My-Subs▼] [Subscribe▼]   │
│  Status: [All▼] [200 ▼] [400 ▼] [500 ▼]                    │
├──────────────────┬──────────┬────────┬─────────┬───────────┤
│ Timestamp        │ Endpoint │ Method │ Status  │ Duration  │
├──────────────────┼──────────┼────────┼─────────┼───────────┤
│ 2025-01-30 19:18 │ /auto... │ GET    │ 200     │ 245ms     │
│ 2025-01-30 19:17 │ /subscr.. │ POST   │ 201    │ 512ms     │
└──────────────────┴──────────┴────────┴─────────┴───────────┘
```

**Features:**
- Log all Edge Function calls
- Show request/response bodies (expandable)
- Filter by endpoint, status code, date range
- Performance metrics (response time)
- Error tracking

**Note:** This requires adding logging to Edge Functions (see Part 3).

---

## Part 2: OpenAPI/Swagger Documentation

### API Endpoints to Document

Based on the iTarget API middleware, document these endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/automations` | List available events |
| GET | `/api/my-subscriptions` | Get user's subscriptions |
| POST | `/api/subscribe` | Subscribe to event |
| GET | `/api/payment-methods` | Get payment methods |
| POST | `/api/cancel-subscription` | Cancel subscription |
| GET | `/api/user/:phone` | Find user by phone |
| GET | `/api/user/:cpf` | Find user by CPF |
| GET | `/api/auth` | Authenticate user |

### OpenAPI Specification Structure

Create `/docs/openapi.yaml`:

```yaml
openapi: 3.0.3
info:
  title: iTarget Middleware API
  description: Middleware for iTarget event management platform
  version: 1.0.0
  contact:
    name: API Support

servers:
  - url: https://your-project.supabase.co/functions/v1
    description: Production (Supabase Edge Functions)

paths:
  /itarget-automations:
    get:
      summary: List available events
      tags:
        - Events
      security:
        - bearerAuth: []
      responses:
        '200':
          description: List of events
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Event'

  /itarget-my-subscriptions:
    get:
      summary: Get user subscriptions
      tags:
        - Subscriptions
      security:
        - bearerAuth: []
      parameters:
        - name: person_id
          in: query
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: User subscriptions
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/MySubscriptionsResponse'

  # ... (other endpoints)

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    Event:
      type: object
      properties:
        activityScheduleId:
          type: integer
        title:
          type: string
        description:
          type: string
        category:
          type: string
          enum: [ANUIDADE, CURSOS AO VIVO, CURSOS ON DEMAND, PRESENCIAL]
        amount:
          type: number
        associatedAmount:
          type: number
        vacancies:
          type: integer
        startDate:
          type: string
          format: date
        endDate:
          type: string
          format: date

    Subscription:
      type: object
      properties:
        id:
          type: integer
        personId:
          type: integer
        activityScheduleId:
          type: integer
        subscriptionType:
          type: string
          enum: [ANUIDADE, EVENTO]
        status:
          type: integer
          enum: [1, 2, 3]
          description: "1=Pending, 2=Subscribed, 3=Cancelled"
        amount:
          type: number
        dueDate:
          type: string
          format: date
        cartUrl:
          type: string
        linkReceipt:
          type: string
        isCancelable:
          type: boolean
```

### Swagger UI Integration

Add Swagger UI to the dashboard:

```typescript
// app/api/docs/route.ts
import { createSwaggerSpec } from 'next-swagger-doc';
import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'iTarget Middleware API',
      version: '1.0.0',
    },
  },
  apis: ['./docs/openapi.yaml'],
};

export async function GET() {
  const spec = swaggerJsdoc(options);
  return Response.json(spec);
}
```

Access Swagger UI at: `http://localhost:3000/api/docs`

---

## Part 3: API Logging Implementation

### New Table: `api_logs_itarget`

Create this table in Supabase to track all API calls:

```sql
CREATE TABLE api_logs_itarget (
    id BIGSERIAL PRIMARY KEY,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL,
    request_body JSONB,
    response_body JSONB,
    status_code INTEGER,
    duration_ms INTEGER,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_logs_endpoint ON api_logs_itarget(endpoint);
CREATE INDEX idx_logs_status ON api_logs_itarget(status_code);
CREATE INDEX idx_logs_created ON api_logs_itarget(created_at DESC);
```

### Edge Function Logging Pattern

Add this helper to each Edge Function:

```typescript
async function logAPICall(
  supabase: SupabaseClient,
  endpoint: string,
  method: string,
  reqBody: any,
  resBody: any,
  status: number,
  duration: number,
  error?: string
) {
  await supabase.from('api_logs_itarget').insert({
    endpoint,
    method,
    request_body: reqBody,
    response_body: resBody,
    status_code: status,
    duration_ms: duration,
    error_message: error
  });
}
```

---

## Part 4: Complete API Documentation (Markdown)

Create `/docs/API-DOCUMENTATION.md` with complete curl examples:

### Example Documentation Format

```markdown
# iTarget Middleware API Documentation

## Authentication

All requests require a Bearer token:

\`\`\`bash
export ITARGET_TOKEN="your-token-here"
\`\`\`

## 1. List Available Events

**Endpoint:** `GET /api/automations`

**Description:** Returns all available events (anuidades, cursos, eventos)

**cURL Example:**
\`\`\`bash
curl --location 'https://demo.api.itarget.com.br/api/store/offers/automation' \\
  --header 'Accept: application/json' \\
  --header 'Authorization: Bearer $ITARGET_TOKEN' \\
  --header 'token: MTU='
\`\`\`

**Response:**
\`\`\`json
{
  "data": [
    {
      "activityScheduleId": 525,
      "title": "TRANSMITINDO SEU EVENTO EM UMA PLATAFORMA VIRTUAL",
      "description": "Híbrido: compartilhe...",
      "category": "CURSOS ON DEMAND",
      "amount": 500,
      "associatedAmount": 300,
      "vacancies": 9996,
      "startDate": "05/05/2021",
      "endDate": "31/12/2025"
    }
  ]
}
\`\`\`

## 2. Get User Subscriptions

**Endpoint:** `GET /api/subscription/persons/my-subscription`

**Description:** Get all subscriptions for authenticated user

**cURL Example:**
\`\`\`bash
curl --request GET \\
  --url 'https://demo.api.itarget.com.br/api/subscription/persons/my-subscription' \\
  --header 'Authorization: Bearer $ITARGET_TOKEN' \\
  --header 'token: MTU='
\`\`\`

**Response Structure:**
\`\`\`json
{
  "data": {
    "tabs": {
      "descriptions": [
        {"description": "Minhas inscricoes", "key": "0"},
        {"description": "Anuidades", "key": "1"},
        {"description": "Eventos", "key": "2"},
        {"description": "Cursos", "key": "3"}
      ],
      "data": {
        "3": [/* courses */]
      }
    }
  }
}
\`\`\`

## 3. Subscribe to Event

**Endpoint:** `POST /api/subscription/persons/subscribe`

**Parameters:**
- `paymentPlanId[]`: Array of payment plan IDs
- `registrationAnnuityId[]`: Array of annuity IDs to include (optional)
- `originInscription`: Origin code (usually 5)

**cURL Example:**
\`\`\`bash
curl --request POST \\
  --url 'https://sbot.api.itarget.com.br/subscription/persons/subscribe' \\
  --header 'Authorization: Bearer $ITARGET_TOKEN' \\
  --header 'content-type: application/json' \\
  --header 'token: MTQ=' \\
  --data '{
    "paymentPlanId": [1245],
    "registrationAnnuityId": [],
    "originInscription": 5
  }'
\`\`\`

**Response:**
\`\`\`json
{
  "data": [{
    "id": 31685,
    "status": 1,
    "cartUrl": "https://demo.hub.itarget.com.br/offer/login?hash=...",
    "accountReceive": [{
      "id": 37954,
      "dueDate": "31/12/2025",
      "amount": 200,
      "status": 1
    }]
  }]
}
\`\`\`

## 4. Get Payment Methods

**Endpoint:** `GET /api/subscription/payments/methods`

**Parameters:**
- `costCenterId`: Cost center ID
- `accountReceiveIds[]`: Array of account receive IDs

**cURL Example:**
\`\`\`bash
curl --request GET \\
  --url 'https://demo.api.itarget.com.br/api/subscription/payments/methods?costCenterId=4&accountReceiveIds[]=37956' \\
  --header 'Authorization: Bearer $ITARGET_TOKEN'
\`\`\`

**Response:**
\`\`\`json
{
  "data": [
    {"gatewayId": 14, "type": "bankPayment", "description": "Boleto"},
    {"gatewayId": 13, "type": "pix", "description": "Pix"},
    {"gatewayId": 8, "type": "card", "description": "Cartao"}
  ]
}
\`\`\`

## 5. Cancel Subscription

**Endpoint:** `POST /api/subscription/persons/unsubscribe`

**Parameters:**
- `subscriptionIds[]`: Array of subscription IDs to cancel
- `annuityCancellation`: Cancellation type (1=full, 2=partial)

**cURL Example:**
\`\`\`bash
curl --request POST \\
  --url 'https://demo.api.itarget.com.br/api/subscription/persons/unsubscribe' \\
  --header 'Authorization: Bearer $ITARGET_TOKEN' \\
  --header 'content-type: application/json' \\
  --header 'token: MTU=' \\
  --data '{
    "subscriptionIds": [31688],
    "annuityCancellation": 2
  }'
\`\`\`

**Response:**
\`\`\`json
{"data": [31688]}
\`\`\`

## Status Codes Reference

| Subscription Status | Code | Description |
|---------------------|------|-------------|
| Pending | 1 | Awaiting payment |
| Subscribed | 2 | Active subscription |
| Cancelled | 3 | Cancelled by user |

| Account Status | Code | Description |
|----------------|------|-------------|
| Open | 1 | Payment pending |
| Paid | 2 | Payment confirmed |
| Quit | 3 | Payment cancelled |

## Use Cases

### UC1: New User Event Discovery
1. User browses available events → `GET /automations`
2. User views event details
3. User subscribes → `POST /subscribe`
4. System returns `cartUrl` for payment

### UC2: Existing User Payment Recovery
1. User checks subscriptions → `GET /my-subscription`
2. Filter by status=1 (pending)
3. Get `cartUrl` from existing subscription
4. User completes payment via cart link

### UC3: Member with Annuity Discount
1. Check if user has unpaid annuities
2. If yes, offer to include annuity in subscription
3. Subscribe with `registrationAnnuityId` parameter
4. User gets member price on events

## Error Handling

| Error Code | Description | Solution |
|------------|-------------|----------|
| 401 | Invalid/expired token | Refresh auth token |
| 404 | User/event not found | Verify IDs |
| 409 | Duplicate subscription | Check existing subs |
| 422 | Invalid parameters | Verify required fields |
| 500 | API error | Retry or contact support |
```

---

## Part 5: Implementation Checklist

### Phase 1: Project Setup
- [ ] Initialize Next.js project with TypeScript
- [ ] Install shadcn/ui components
- [ ] Configure Supabase client
- [ ] Set up environment variables

### Phase 2: Core Pages
- [ ] Dashboard home with stats
- [ ] Users list page
- [ ] Events catalog page
- [ ] Subscriptions page
- [ ] API logs page

### Phase 3: Components
- [ ] Stats cards
- [ ] Data tables (users, events, subscriptions)
- [ ] Filter components
- [ ] Modals for details
- [ ] Charts (revenue, activity)

### Phase 4: API Integration
- [ ] Create Supabase client helpers
- [ ] Implement data fetching hooks
- [ ] Add error handling
- [ ] Add loading states

### Phase 5: Documentation
- [ ] Create OpenAPI spec
- [ ] Set up Swagger UI
- [ ] Write markdown documentation
- [ ] Add curl examples for all endpoints

### Phase 6: Logging (Optional Enhancement)
- [ ] Create `api_logs_itarget` table
- [ ] Add logging to Edge Functions
- [ ] Build logs viewer in dashboard

---

## Critical Files to Create/Modify

### New Files
```
/Users/brunofalcao/Desktop/Aplicações/biblioteca de prompts/Itarget/
├── dashboard/                     # NEW: Next.js project
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── docs/
│       └── API-DOCUMENTATION.md   # Complete API docs
└── database/
    └── 001-add-logging-table.sql  # Logging table
```

### Key Configuration
```env
# .env.local for dashboard
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

---

## Verification Plan

### Dashboard Testing
1. Start dev server: `npm run dev`
2. Navigate to `http://localhost:3000/dashboard`
3. Verify stats cards load real data
4. Test filters on users/events/subscriptions pages
5. Verify clicking rows opens detail modals

### Documentation Testing
1. Access Swagger UI: `http://localhost:3000/api/docs`
2. Verify all endpoints are documented
3. Test curl examples from documentation
4. Verify response schemas match actual API

### Integration Testing
1. Create new subscription via dashboard
2. Verify it appears in subscriptions list
3. Check API logs table for the request
4. Test payment link generation
