# iTarget - Business Analysis & Insights

## Business Model Understanding

iTarget is an **event management platform for associations** (like SBEE - Brazilian medical associations). The system handles:
- **Anuidades** (Annual memberships) - recurring revenue for associations
- **Eventos** (Events) - conferences, seminars, courses
- **Cursos** (Courses) - educational content, both live and on-demand
- **Certificados** (Certificates) - proof of participation/completion

---

## Key Business Entities & Their Meaning

### 1. User Persona System (`persona`)

The platform classifies users by their relationship status with the association:

| personaId | Description | Business Meaning |
|-----------|-------------|-------------------|
| 5 | "associado com pendências com a entidade" | Has unpaid dues - needs payment recovery |
| ? | "Sócio Quite" | Paid up member - premium access |
| ? | "Não associado" | Non-member - limited access |

**Financial Status** (`financialStatus`):
- **"D"** = Em Débito (In debt) - Block access, request payment
- **"Q"** = Quite (Paid up) - Full access granted

> **Insight**: The agent should prioritize users in "D" status for payment recovery campaigns.

---

### 2. Event Categories & Business Value

| Category | Example | Price Range | Business Priority |
|----------|---------|-------------|-------------------|
| ANUIDADE | Anuidade 2025 | R$150 | High - Core revenue |
| CURSOS AO VIVO | Eleições Online, Crédenciamento | R$500 | Medium - Education |
| CURSOS ON DEMAND | Icongresso Essencial | R$200 | Medium - Scalable |
| PRESENCIAL | Inovação e Tendências | R$200 | Low - Logistically complex |

> **Insight**: Anuidades (memberships) are the highest priority. Events are secondary revenue streams.

---

### 3. Subscription States & User Journey

```
┌─────────────┐    Subscribe    ┌──────────────┐    Payment    ┌─────────────┐
│   Browse    │  ──────────────> │  Pending     │  ──────────> │   Active    │
│   Events    │                 │  (status:1)  │             │  (status:2)  │
└─────────────┘                 └──────────────┘             └─────────────┘
       │                              │                            │
       │                              │ Cancel                     │
       └──────────────────────────────┴────────────────────────┘
```

| State | Status | Business Action |
|-------|--------|-----------------|
| Pending | `statusSubscription: 1` | Send payment reminders, share cartUrl |
| Subscribed | `statusSubscription: 2` | Send event details, certificate link |
| Overdue | `isOverdue: "S"` | Urgent recovery campaign |

---

## Important Business Fields

### From User Data
```json
{
  "personId": 15142,           // Unique identifier - use for CRM linkage
  "name": "TERESA PONTE",      // Personalization
  "email": "...",               // Communication channel
  "financialStatus": "D",      // PAYMENT RECOVERY TARGET
  "professionalCategory": "ACADÊMICO"  // Segmentation
}
```

### From Subscription Data
```json
{
  "accountReceiveId": 37954,    // Link to payment system
  "amount": 200,                // Revenue per subscription
  "dueDate": "2025-12-31",      // Cash flow planning
  "accountReceiveStatus": 1,    // 1=Open, 2=Paid, 3=Quit
  "isOverdue": "S",             // URGENT - collections needed
  "cartUrl": "https://...",     // DIRECT PAYMENT LINK
  "linkReceipt": "https://...", // Proof of purchase
  "isCancelable": true          // Refund eligibility
}
```

### From Event Data
```json
{
  "vacancies": 9996,            // SCARCITY marketing trigger
  "memberStatus": "Não quite",  // Upsell opportunity
  "associatedAmount": 300,      // Member discount (500→300)
  "installment": 1              // Payment flexibility
}
```

---

## Business Insights for Agent Behavior

### 1. Prioritization Matrix

| User Status | Event Interest | Agent Action |
|-------------|----------------|--------------|
| In Debt (D) + High value event | Payment link + Urgency | "Only 3 spots left!" |
| In Debt (D) + Membership | Direct payment link | "Regularize now to unlock" |
| Paid (Q) + New event | Soft sell | "Exclusive member content" |
| Paid (Q) + Almost full event | Scarcity sell | "Last 5 spots!" |

### 2. Revenue Optimization

**Member Discount Leverage:**
- Non-member price: R$500
- Member price: R$300 (40% discount)
- **Strategy**: Remind non-members of the savings they're missing

**Cashback Data:**
```json
"cashback": {
  "accumulated": 0,
  "redeemed": 0
}
```
- Users with accumulated cashback are more likely to convert
- Offer cashback as payment discount

### 3. Recovery Campaign Triggers

| Trigger | Condition | Message |
|---------|-----------|---------|
| New subscription created | `status: 1` + `isOverdue: S` | Payment link + deadline |
| Subscription pending 3+ days | `dueDate` passed | Urgency + installment offer |
| High-value event | `amount > 300` | Installment option |
| Member discount available | `memberStatus: "Não quite"` | "Pay membership to save 40%" |

---

## Agent Conversation Flows (Business Logic)

### Flow 1: "O que eu tenho?" (Portfolio Review)
```
User: "Minhas inscrições"
Agent: Check /my-subscriptions
  → Group by status (Pendente vs Quitado)
  → Highlight urgent payments first
  → Show total value at stake
```

### Flow 2: "Quero pagar" (Payment Recovery)
```
User: "Gerar boleto"
Agent:
  1. Find pending subscriptions (`status: 1`)
  2. Get accountReceiveId
  3. Return cartUrl directly
  4. Add urgency if overdue
```

### Flow 3: "Quero me inscrever" (New Sale)
```
User: "Quero o curso de eleições"
Agent:
  1. Match event name to activityScheduleId
  2. Check if already subscribed (avoid error)
  3. Show price + member discount
  4. Subscribe and return cartUrl
```

### Flow 4: "Quero cancelar" (Retention)
```
User: "Cancelar inscrição"
Agent:
  1. Check isCancelable flag
  2. If true: Cancel + send feedback survey
  3. If false: Explain reason + offer alternatives
```

---

## KPIs to Track

### Acquisition
- `conversion_rate` = Subscriptions created / Events viewed
- `time_to_first_purchase` = Days from first contact to payment

### Revenue
- `arpu` = Average revenue per user (total amount / active users)
- `membership_vs_events_split` = Revenue from annuities vs events

### Retention
- `cancellation_rate` = Cancelled / Active subscriptions
- `renewal_rate` = Members who renew annual membership

### Engagement
- `course_completion_rate` = Certificates issued / Enrollments
- `event_attendance_rate` = Check-ins / Registrations

---

## Supabase Views for Business Intelligence

### 1. Revenue Pipeline
```sql
CREATE VIEW v_revenue_pipeline AS
SELECT
    category,
    account_receive_status,
    COUNT(*) as count,
    SUM(amount) as total_value,
    AVG(amount) as avg_value
FROM subscriptions_itarget s
JOIN events_itarget e ON s.activity_schedule_id = e.activity_schedule_id
GROUP BY category, account_receive_status;
```

### 2. At-Risk Members (Churn Prevention)
```sql
CREATE VIEW v_at_risk_members AS
SELECT
    person_id,
    name,
    email,
    COUNT(*) as pending_items,
    SUM(amount) as pending_value,
    MAX(CASE WHEN is_overdue = 'S' THEN due_date END) as oldest_overdue
FROM users_itarget u
JOIN subscriptions_itarget s ON u.person_id = s.person_id
WHERE account_receive_status = 1  -- Em aberto
GROUP BY person_id, name, email
HAVING SUM(amount) > 500;  -- High value targets
```

### 3. Member Upgrade Opportunities
```sql
CREATE VIEW v_upgrade_opportunities AS
SELECT
    u.person_id,
    u.name,
    u.financial_status,
    COUNT(CASE WHEN e.category = 'ANUIDADE' AND s.account_receive_status = 1 THEN 1 END) as unpaid_anuities,
    SUM(CASE WHEN s.account_receive_status = 1 THEN s.amount END) as total_pending
FROM users_itarget u
JOIN subscriptions_itarget s ON u.person_id = s.person_id
JOIN events_itarget e ON s.activity_schedule_id = e.activity_schedule_id
WHERE u.financial_status = 'D'  -- In debt
GROUP BY u.person_id, u.name, u.financial_status;
```

---

## Recommended Agent Prompts (Business-Focused)

### For Payment Recovery
> "Você tem 2 inscrições pendentes totalizando R$700. Uma delas já venceu. Posso gerar o link de pagamento agora?"

### For New Sales
> "Como associado, você tem 40% de desconto nos cursos. O 'Curso de Eleições' está com apenas 5 vagas. Quer garantir sua vaga?"

### For Retention
> "Vi que você quer cancelar. Antes de confirmar, sabia que esse curso dá certificado reconhecido pelo MEC? Posso te mostrar o conteúdo?"

---

## Summary for Product Owners

| What | Why | How |
|------|-----|-----|
| Track `persona` changes | Identify churn risk | Automate retention campaigns |
| Monitor `vacancies` | Scarcity marketing | Trigger urgency messages when < 20 |
| Use `memberStatus` | Upsell memberships | Show savings from being "Quite" |
| Analyze `professionalCategory` | Tailor content | Recommend relevant events |
| Watch `isOverdue` | Cash flow | Prioritize collection efforts |
