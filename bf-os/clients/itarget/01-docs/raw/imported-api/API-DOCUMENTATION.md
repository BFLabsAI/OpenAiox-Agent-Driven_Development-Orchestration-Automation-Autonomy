# iTarget Middleware API Documentation

Complete API reference for the iTarget event management middleware system.

---

## Table of Contents

1. [Authentication](#authentication)
2. [Base URLs](#base-urls)
3. [Endpoints](#endpoints)
4. [Data Models](#data-models)
5. [Status Codes](#status-codes)
6. [Use Cases](#use-cases)
7. [Error Handling](#error-handling)

---

## Authentication

All requests require a Bearer token obtained from the iTarget authentication endpoint.

### Getting Your Token

```bash
# Set your token as an environment variable
export ITARGET_TOKEN="your-jwt-token-here"
```

### Token Header Format

```
Authorization: Bearer <token>
token: MTU=  # Required by iTarget API
```

---

## Base URLs

| Environment | Base URL |
|-------------|----------|
| Demo | `https://demo.api.teste.itarget.com.br` |
| Production | `https://api.itarget.com.br` |
| Supabase Edge Functions | `https://your-project.supabase.co/functions/v1` |

---

## Endpoints

---

### 1. List Available Events

Retrieves all available events (anuidades, cursos, eventos) from the catalog.

**Endpoint:** `GET /api/store/offers/automation`

**Supabase Function:** `itarget-automations`

#### Request

```bash
curl --location 'https://demo.api.teste.itarget.com.br/api/store/offers/automation' \
  --header 'Accept: application/json' \
  --header 'Accept-Language: pt-BR' \
  --header 'Authorization: Bearer $ITARGET_TOKEN' \
  --header 'token: MTU='
```

#### Response (200 OK)

```json
{
  "data": [
    {
      "costCenterDescription": "PLATAFORMA DE CURSOS / EAD",
      "paymentPlanId": null,
      "activityScheduleId": 525,
      "description": "Híbrido: compartilhe o seu evento presencial em tempo real",
      "title": "TRANSMITINDO SEU EVENTO EM UMA PLATAFORMA VIRTUAL",
      "startDate": "05/05/2021",
      "endDate": "31/12/2025",
      "activityTypeCategory": "CURSOS ON DEMAND",
      "costCenterId": 10,
      "vacancies": 9996,
      "paymentPlan": {
        "id": 1005,
        "amount": 500,
        "isCourtesy": false,
        "associatedAmount": 300,
        "installment": 1,
        "category": "EFETIVO",
        "memberStatus": "Não quite"
      }
    }
  ]
}
```

#### Event Categories

| Category | Description |
|----------|-------------|
| `ANUIDADE` | Annual membership |
| `CURSOS AO VIVO` | Live courses |
| `CURSOS ON DEMAND` | On-demand courses |
| `PRESENCIAL` | In-person events |
| `OUTROS` | Other events |

---

### 2. Get User Subscriptions

Retrieves all subscriptions for the authenticated user, grouped by category.

**Endpoint:** `GET /api/subscription/persons/my-subscription`

**Supabase Function:** `itarget-my-subscriptions`

#### Request

```bash
curl --request GET \
  --url 'https://demo.api.teste.itarget.com.br/api/subscription/persons/my-subscription' \
  --header 'Accept: application/json' \
  --header 'Authorization: Bearer $ITARGET_TOKEN' \
  --header 'token: MTU='
```

#### Response (200 OK)

```json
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
        "3": [
          {
            "activityDescription": "DOMINANDO A GESTÃO DE CURSOS E PROVAS DE TÍTULO COM ICASE",
            "activityScheduleStartDate": "2025-01-01",
            "activityScheduleEndDate": "2025-12-28",
            "activityScheduleId": 526,
            "activityScheduleDescription": "DOMINANDO A GESTÃO DE CURSOS E PROVAS DE TÍTULO COM ICASE",
            "activityTypeDescription": "CURSOS AO VIVO",
            "accountReceiveId": 37954,
            "id": 31685,
            "createdAt": "2026-01-30 19:18:06.232392",
            "amount": 200,
            "image": {
              "desktop": {
                "card": {
                  "dark": "https://icongresso-x.s3-sa-east-1.amazonaws.com/demo/activity-scheduling/176340375083216.png",
                  "light": "https://icongresso-x.s3-sa-east-1.amazonaws.com/demo/activity-scheduling/176340374274802.png"
                }
              }
            },
            "statusSubscription": 1,
            "installment": 1,
            "dueDate": "2025-12-31",
            "accountReceiveStatus": 1,
            "categoryActivityType": 3,
            "costCenterId": 10,
            "isOverdue": "S",
            "accountReceiveStatusDescription": "Em aberto",
            "isCourtesy": false,
            "statusSubscriptionDescription": "Pendente de Pagamento",
            "amountWithDiscount": 200,
            "title": "DOMINANDO A GESTÃO DE CURSOS E PROVAS DE TÍTULO COM ICASE",
            "linkReceipt": null,
            "bankToken": "eyJudW1iZXIiOiIyNzk4NDU1MDAwOTk5MTQ2MyIsImFjY291bnRSZWNlaXZlSWRzIjpbMzc5NTRdfQ==",
            "isCancelable": true,
            "cartUrl": "https://demo.hub.itarget.com.br/offer/login?hash=15142d9ffc70334c0ca68ce191aa134ae07a009bb4042&redirect=L2NhcnRDaGVja291dD9pdGVtcz1NemM1TlRRPQ=="
          }
        ]
      }
    }
  }
}
```

---

### 3. Subscribe to Event

Creates a new subscription for an event. Optionally includes unpaid annuities.

**Endpoint:** `POST /api/subscription/persons/subscribe`

**Supabase Function:** `itarget-subscribe`

#### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `paymentPlanId[]` | array[int] | Yes | Payment plan IDs to subscribe |
| `registrationAnnuityId[]` | array[int] | No | Annuity IDs to include (for member discount) |
| `originInscription` | int | Yes | Origin code (usually 5) |

#### Request

```bash
curl --request POST \
  --url 'https://sbot.api.itarget.com.br/subscription/persons/subscribe' \
  --header 'Authorization: Bearer $ITARGET_TOKEN' \
  --header 'content-type: application/json' \
  --header 'token: MTQ=' \
  --data '{
    "paymentPlanId": [1245],
    "registrationAnnuityId": [],
    "originInscription": 5
  }'
```

#### Response (200 OK)

```json
{
  "data": [
    {
      "personId": 15142,
      "paymentPlanId": 1337,
      "associationId": 3729,
      "status": 1,
      "originInscription": 5,
      "id": 31685,
      "accountReceive": [
        {
          "id": 37954,
          "accountReceiveIdInBase64": "Mzc5NTQ=",
          "dueDate": "31/12/2025",
          "amount": 200,
          "status": 1,
          "costCenterId": 10
        }
      ],
      "cartUrl": "https://demo.hub.itarget.com.br/offer/login?hash=15142d9ffc70334c0ca68ce191aa134ae07a009bb4042&redirect=L2NhcnRDaGVja291dD9pdGVtcz1NemM1TlRRPQ=="
    }
  ]
}
```

#### Important Notes

- **Avoid Duplicate Subscriptions**: Always check if user is already subscribed before calling this endpoint
- **cartUrl**: This is the payment link - save it for the user
- **Member Discount**: Include `registrationAnnuityId` to get `associatedAmount` pricing

---

### 4. Get Payment Methods

Retrieves available payment methods for a specific subscription.

**Endpoint:** `GET /api/subscription/payments/methods`

**Supabase Function:** `itarget-payment-methods`

#### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `costCenterId` | int | Yes | Cost center ID |
| `accountReceiveIds[]` | array[int] | Yes | Account receive IDs |

#### Request

```bash
curl --request GET \
  --url 'https://demo.api.teste.itarget.com.br/api/subscription/payments/methods?costCenterId=4&accountReceiveIds[]=37956' \
  --header 'Accept: application/json' \
  --header 'Authorization: Bearer $ITARGET_TOKEN'
```

#### Response (200 OK)

```json
{
  "data": [
    {
      "gatewayId": 14,
      "type": "bankPayment",
      "description": "Boleto",
      "flags": null
    },
    {
      "gatewayId": 13,
      "type": "pix",
      "description": "Pix",
      "flags": null
    },
    {
      "gatewayId": 8,
      "type": "card",
      "description": "Cartao",
      "flags": []
    }
  ]
}
```

#### Payment Methods

| gatewayId | type | Description |
|-----------|------|-------------|
| 14 | bankPayment | Boleto Bancário |
| 13 | pix | Pix (instant payment) |
| 8 | card | Credit Card |

---

### 5. Cancel Subscription

Cancels an active subscription.

**Endpoint:** `POST /api/subscription/persons/unsubscribe`

**Supabase Function:** `itarget-cancel-subscription`

#### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `subscriptionIds[]` | array[int] | Yes | Subscription IDs to cancel |
| `annuityCancellation` | int | Yes | Cancellation type (1=full, 2=partial) |

#### Request

```bash
curl --request POST \
  --url 'https://demo.api.teste.itarget.com.br/api/subscription/persons/unsubscribe' \
  --header 'Accept: application/json' \
  --header 'Authorization: Bearer $ITARGET_TOKEN' \
  --header 'content-type: application/json' \
  --header 'token: MTU=' \
  --data '{
    "subscriptionIds": [31688],
    "annuityCancellation": 2
  }'
```

#### Response (200 OK)

```json
{
  "data": [31688]
}
```

#### Cancellation Types

| Value | Description |
|-------|-------------|
| 1 | Full cancellation (include annuities) |
| 2 | Partial cancellation (event only) |

---

### 6. Authenticate User

Authenticates a user and returns their profile with access token.

**Endpoint:** `POST /api/auth/persons/automation`

#### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `phone` | string | Conditional | User phone number (format: 5511999999999) |
| `document` | string | Conditional | User CPF/document |

#### Request (by Phone)

```bash
curl --request POST \
  --url 'https://demo.api.teste.itarget.com.br/api/auth/persons/automation' \
  --header 'Accept: application/json' \
  --header 'content-type: application/json' \
  --data '{
    "phone": "5511999999999"
  }'
```

#### Request (by Document)

```bash
curl --request POST \
  --url 'https://demo.api.teste.itarget.com.br/api/auth/persons/automation' \
  --header 'Accept: application/json' \
  --header 'content-type: application/json' \
  --data '{
    "document": "12345678900"
  }'
```

#### Response (200 OK)

```json
{
  "data": {
    "personId": 15142,
    "name": "TERESA PONTE",
    "email": "teresa@example.com",
    "phone": "5511999999999",
    "cpf": "12345678900",
    "financialStatus": "D",
    "accessToken": "eyJ0eXAiOiJKV1QiLCJhbGci...",
    "tokenExpiresAt": "2025-02-01T00:00:00Z"
  }
}
```

---

### 7. Get User Profile

Retrieves the authenticated user's profile information.

**Endpoint:** `GET /api/auth/persons/me`

#### Request

```bash
curl --request GET \
  --url 'https://demo.api.teste.itarget.com.br/api/auth/persons/me' \
  --header 'Authorization: Bearer $ITARGET_TOKEN' \
  --header 'token: MTU='
```

#### Response (200 OK)

```json
{
  "data": {
    "personId": 15142,
    "name": "TERESA PONTE",
    "email": "teresa@example.com",
    "phone": "5511999999999",
    "cpf": "12345678900",
    "financialStatus": "D",
    "professionalCategory": "ACADÊMICO",
    "persona": {
      "personaId": 5,
      "description": "associado com pendências com a entidade"
    }
  }
}
```

---

## Data Models

### Event Model

```typescript
interface Event {
  activityScheduleId: number;
  title: string;
  description: string;
  category: 'ANUIDADE' | 'CURSOS AO VIVO' | 'CURSOS ON DEMAND' | 'PRESENCIAL' | 'OUTROS';
  amount: number;              // Regular price
  associatedAmount: number;    // Member price
  vacancies: number;
  startDate: string;           // DD/MM/YYYY
  endDate: string;             // DD/MM/YYYY
  costCenterId: number;
  costCenterDescription: string;
  paymentPlanId: number | null;
  memberStatus: 'Quite' | 'Não quite';
  installment: number;
  images?: {
    desktop?: {
      card?: {
        dark?: string;
        light?: string;
      }
    }
  };
}
```

### Subscription Model

```typescript
interface Subscription {
  id: number;
  personId: number;
  activityScheduleId: number;
  subscriptionType: 'ANUIDADE' | 'EVENTO';
  status: 1 | 2 | 3;           // 1=Pending, 2=Subscribed, 3=Cancelled
  title: string;
  amount: number;
  accountReceiveId: number;
  accountReceiveStatus: 1 | 2 | 3;  // 1=Open, 2=Paid, 3=Quit
  accountReceiveStatusDescription: string;
  dueDate: string;             // YYYY-MM-DD
  cartUrl: string;
  linkReceipt: string | null;
  isCancelable: boolean;
  isOverdue: 'S' | 'N';
  statusSubscriptionDescription: string;
}
```

### User Model

```typescript
interface User {
  personId: number;
  name: string;
  email: string;
  phone: string;
  cpf: string;
  financialStatus: 'D' | 'Q';   // D=In Debt, Q=Paid Up
  professionalCategory?: string;
  accessToken?: string;
  tokenExpiresAt?: string;
}
```

---

## Status Codes

### Subscription Status

| Code | Description | Action |
|------|-------------|--------|
| 1 | Pending | Awaiting payment - send cartUrl |
| 2 | Subscribed | Active - send event details |
| 3 | Cancelled | Cancelled by user |

### Account Receive Status

| Code | Description | Action |
|------|-------------|--------|
| 1 | Open (Em aberto) | Payment pending |
| 2 | Paid (Quitado) | Payment confirmed |
| 3 | Quit | Payment cancelled |

### Financial Status

| Code | Description |
|------|-------------|
| D | Em Débito (In Debt) |
| Q | Quite (Paid Up) |

### HTTP Status Codes

| Code | Description | Solution |
|------|-------------|----------|
| 200 | Success | Request completed |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid parameters |
| 401 | Unauthorized | Invalid/expired token |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate subscription |
| 422 | Unprocessable Entity | Validation error |
| 500 | Server Error | Retry or contact support |

---

## Use Cases

### UC1: New User Event Discovery

**Flow:** Browse → View Details → Subscribe → Pay

1. User browses available events
   ```bash
   GET /api/store/offers/automation
   ```

2. User views event details (from local data)

3. User subscribes to event
   ```bash
   POST /api/subscription/persons/subscribe
   {
     "paymentPlanId": [1245],
     "registrationAnnuityId": [],
     "originInscription": 5
   }
   ```

4. System returns `cartUrl` for payment

### UC2: Existing User Payment Recovery

**Flow:** Check Subscriptions → Filter Pending → Get Payment Link

1. User checks their subscriptions
   ```bash
   GET /api/subscription/persons/my-subscription
   ```

2. Filter by `statusSubscription: 1` (pending)

3. Get `cartUrl` from existing subscription

4. User completes payment via cart link

### UC3: Member with Annuity Discount

**Flow:** Check Annuities → Offer Discount → Subscribe with Annuity

1. Check if user has unpaid annuities
   ```bash
   GET /api/subscription/persons/my-subscription
   # Look for subscriptionType: "ANUIDADE" with status: 1
   ```

2. If unpaid annuities exist, offer member discount

3. Subscribe including annuity for member price
   ```bash
   POST /api/subscription/persons/subscribe
   {
     "paymentPlanId": [1245],
     "registrationAnnuityId": [123],  // Include annuity
     "originInscription": 5
   }
   ```

4. User gets `associatedAmount` pricing (40% discount typical)

### UC4: Cancel Subscription

**Flow:** Check Cancellability → Cancel → Confirm

1. Check `isCancelable: true` before attempting

2. Cancel subscription
   ```bash
   POST /api/subscription/persons/unsubscribe
   {
     "subscriptionIds": [31688],
     "annuityCancellation": 2
   }
   ```

3. Confirm cancellation (response contains cancelled IDs)

---

## Error Handling

### Common Errors

#### 401 Unauthorized

```json
{
  "error": "Unauthorized",
  "message": "Invalid or expired token"
}
```

**Solution:** Refresh the authentication token by calling `/api/auth/persons/automation`

#### 409 Conflict (Duplicate Subscription)

```json
{
  "error": "Conflict",
  "message": "User already subscribed to this event"
}
```

**Solution:** Check existing subscriptions before creating new ones

#### 422 Unprocessable Entity

```json
{
  "error": "Validation Error",
  "message": "paymentPlanId is required",
  "errors": [
    {"field": "paymentPlanId", "message": "Cannot be empty"}
  ]
}
```

**Solution:** Verify all required parameters are present

#### 500 Server Error

```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred"
}
```

**Solution:** Retry the request or contact support

---

## Best Practices

### 1. Token Management

- Store tokens securely
- Check `tokenExpiresAt` before making requests
- Implement automatic token refresh

### 2. Avoiding Duplicates

Always check if a user is already subscribed before creating new subscriptions:

```javascript
// Check existing subscriptions first
const existing = subscriptions.find(
  s => s.activityScheduleId === eventId && s.status !== 3
);

if (existing) {
  // Return existing cartUrl instead of creating duplicate
  return existing.cartUrl;
}
```

### 3. Member Discounts

When a user has unpaid annuities:
- Show both regular price and member price
- Highlight the savings (typically 40%)
- Offer to include annuity in subscription

### 4. Payment Recovery

For users with pending payments:
- Prioritize by overdue status
- Send reminders with direct cartUrl
- Offer installment options when available

---

## Support

For API support, contact:
- Email: api-support@itarget.com.br
- Documentation: [GitHub Wiki](https://github.com/itarget/api-docs)
- Status Page: [status.itarget.com.br](https://status.itarget.com.br)
