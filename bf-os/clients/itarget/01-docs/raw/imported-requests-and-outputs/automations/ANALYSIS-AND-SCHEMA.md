# iTarget API Analysis & Supabase Schema Design

## API Test Results Summary

| # | Endpoint | Method | Status | Key Fields |
|---|----------|--------|--------|------------|
| 00 | `/api/auth/persons/automation` | POST | ✅ 200 | personId, accessToken, name, email, persona |
| 00 | `/api/auth/persons/login-document` | POST | ✅ 200 | personId, accessToken, hashLinkPassword |
| 00.1 | `/api/auth/persons/me` | GET | ✅ 200 | id, name, email, cpf, association, persona |
| 01 | `/api/store/offers/automation` | GET | ✅ 200 | 15 events with paymentPlan, activityScheduleId |
| 02 | `/api/subscription/persons/my-subscription` | GET | ✅ 200 | tabs: subscriptions, annuities, events, courses |
| 03 | `/api/subscription/persons/subscribe` | POST | ✅ 200/400 | Creates subscription or returns error if subscribed |
| 05 | `/api/subscription/payments/methods` | GET | ✅ 200 | Boleto, Pix, Card payment methods |
| 06 | `/api/subscription/persons/unsubscribe` | POST | ✅ 200 | Cancels subscription by ID |
| 07 | `/subscription/persons/cart/url` | GET | ❌ 404 | cartUrl already in subscribe response |

---

## Base URLs
- **Main API**: `https://demo.api.itarget.com.br`
- **Events API**: `https://demo.api.teste.itarget.com.br`

---

## Key Data Structures

### User (from /api/auth/persons/me)
```json
{
  "id": 15142,
  "name": "TERESA PONTE",
  "email": "mariateresacbponte@gmail.com",
  "cpf": "60918257395",
  "association": {
    "id": 3729,
    "status": 2,
    "financialStatus": "D",
    "financialStatusDescription": "Sócio em Débito"
  },
  "persona": {
    "id": 5,
    "description": "associado com pendências com a entidade"
  }
}
```

### Event (from /api/store/offers/automation)
```json
{
  "activityScheduleId": 525,
  "title": "TRANSMITINDO SEU EVENTO EM UMA PLATAFORMA VIRTUAL",
  "paymentPlan": { "id": 1005, "amount": 500, "memberStatus": "Não quite" },
  "costCenterId": 10,
  "vacancies": 9996
}
```

### Subscription (from subscribe response)
```json
{
  "id": 31689,
  "personId": 15142,
  "paymentPlanId": 1352,
  "accountReceive": [{
    "id": 37957,
    "accountReceiveIdInBase64": "Mzc5NTc=",
    "amount": 200,
    "status": 1,
    "dueDate": "31/08/2025"
  }],
  "cartUrl": "https://demo.hub.itarget.com.br/..."
}
```

---

## Supabase Schema Design

### 1. users_itarget
```sql
CREATE TABLE users_itarget (
  person_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  cpf TEXT UNIQUE,
  phone TEXT,
  association_id INTEGER,
  financial_status TEXT, -- D = Débito, Q = Quite
  persona_id INTEGER,
  persona_description TEXT,
  access_token TEXT,
  token_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2. events_itarget
```sql
CREATE TABLE events_itarget (
  activity_schedule_id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  payment_plan_id INTEGER,
  amount DECIMAL(10,2),
  associated_amount DECIMAL(10,2),
  member_status TEXT, -- "Quite", "Não quite"
  category TEXT, -- "ANUIDADE", "CURSOS AO VIVO", "PRESENCIAL", etc.
  cost_center_id INTEGER,
  cost_center_description TEXT,
  vacancies INTEGER,
  start_date DATE,
  end_date DATE,
  images JSONB, -- {desktop: {card: {...}, ...}, mobile: {...}}
  detail HTML, -- Full HTML description
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 3. subscriptions_itarget
```sql
CREATE TABLE subscriptions_itarget (
  id INTEGER PRIMARY KEY,
  person_id INTEGER REFERENCES users_itarget(person_id),
  activity_schedule_id INTEGER REFERENCES events_itarget(activity_schedule_id),
  payment_plan_id INTEGER,
  association_id INTEGER,
  status INTEGER, -- 1=Pendente, 2=Inscrito, 3=Cancelado
  origin_inscription INTEGER,
  account_receive_id INTEGER,
  account_receive_status INTEGER, -- 1=Em aberto, 2=Pago, 3=Quitado
  amount DECIMAL(10,2),
  due_date DATE,
  cart_url TEXT,
  link_receipt TEXT,
  bank_token TEXT,
  is_cancelable BOOLEAN,
  is_overdue BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 4. anuitys_itarget
```sql
CREATE TABLE anuitys_itarget (
  account_receive_id INTEGER PRIMARY KEY,
  person_id INTEGER REFERENCES users_itarget(person_id),
  activity_schedule_id INTEGER,
  year INTEGER,
  amount DECIMAL(10,2),
  status INTEGER, -- 1=Em aberto, 2=Pago, 3=Quitado
  status_description TEXT,
  link_receipt TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Agent Views (Simplified Queries)

```sql
-- View for agent: What does the user have?
CREATE VIEW v_user_subscriptions AS
SELECT
    s.id,
    e.title,
    e.category,
    s.amount,
    CASE s.account_receive_status
        WHEN 1 THEN 'Em aberto'
        WHEN 2 THEN 'Pago'
        WHEN 3 THEN 'Quitado'
    END as status,
    s.due_date,
    s.cart_url,
    s.link_receipt,
    s.is_cancelable
FROM subscriptions_itarget s
LEFT JOIN events_itarget e ON s.activity_schedule_id = e.activity_schedule_id
WHERE s.person_id = current_person_id();

-- View for agent: Available events to subscribe
CREATE VIEW v_available_events AS
SELECT
    e.activity_schedule_id,
    e.title,
    e.category,
    e.amount,
    e.vacancies,
    e.member_status,
    CASE
        WHEN s.id IS NOT NULL THEN 'subscribed'
        WHEN e.member_status = 'Não quite' THEN 'payment_required'
        ELSE 'available'
    END as subscription_status
FROM events_itarget e
LEFT JOIN subscriptions_itarget s ON e.activity_schedule_id = s.activity_schedule_id
    AND s.person_id = current_person_id();
```

---

## Middleware App Requirements

### Endpoints to Expose (Simplified for Agent)

| Agent Action | Middleware Endpoint | Internal API Call |
|--------------|---------------------|-------------------|
| Login user | `POST /login` | `/api/auth/persons/automation` |
| Get my subscriptions | `GET /subscriptions` | `/api/subscription/persons/my-subscription` |
| List events | `GET /events` | `/api/store/offers/automation` |
| Subscribe | `POST /subscribe` | `/api/subscription/persons/subscribe` |
| Get payment methods | `GET /payment-methods` | `/api/subscription/payments/methods` |
| Cancel | `POST /cancel` | `/api/subscription/persons/unsubscribe` |

### Sync Jobs (Background)
1. **Sync Users** - Daily: Refresh tokens, update persona status
2. **Sync Events** - Hourly: Get new events, update vacancies
3. **Sync Subscriptions** - Every 15 min: Check payment status, receipt links

### Stack Recommendation
- **Runtime**: Node.js or Python (FastAPI)
- **Database**: Supabase (PostgreSQL)
- **Queue**: BullMQ / Celery for background jobs
- **Cache**: Redis for token management

---

## Agent Tool Simplification

**Before** (Complex):
```
1. Agent calls /api/store/offers/automation
2. Agent parses 15 events with payment plans
3. Agent calls /api/subscription/persons/subscribe
4. Agent handles error if already subscribed
5. Agent extracts accountReceiveId
6. Agent calls /api/subscription/payments/methods
```

**After** (Simple):
```
1. Agent: "GET /events" → Returns normalized event list with subscription_status
2. Agent: "POST /subscribe?event_id=59" → Returns {cart_url, status}
3. Agent: "GET /payment-methods?subscription_id=123" → Returns [Boleto, Pix, Card]
```

---

## Next Steps
1. Create Supabase project
2. Run schema migrations
3. Build middleware app with endpoints
4. Set up sync jobs
5. Update agent tools to use middleware
