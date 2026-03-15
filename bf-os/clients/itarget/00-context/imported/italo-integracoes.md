# Integrações - iTarget

APIs, bancos de dados e sistemas integrados.

---

## 🔌 APIs Externas

### iTarget API

| Campo | Valor |
|-------|-------|
| **Nome** | iTarget API |
| **Base URL** | `https://api.itarget.com.br/api` |
| **Autenticação** | Bearer Token |
| **Rate Limit** | 100 req/min |

**Endpoints utilizados:**

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/store/offers/automation` | GET | Busca eventos disponíveis |
| `/subscription/persons/my-subscription` | GET | Busca inscrições do usuário |
| `/subscription/persons/subscribe` | POST | Cria nova inscrição |
| `/subscription/persons/unsubscribe` | POST | Cancela inscrição |
| `/subscription/payments/methods` | GET | Lista formas de pagamento |

**Resposta padrão - Eventos:**
```json
{
  "title": "Nome do Evento",
  "image": "https://...",
  "typeActivity": "CURSOS AO VIVO",
  "activityLocation": "São Paulo"
}
```

---

### WhatsApp Cloud API

| Campo | Valor |
|-------|-------|
| **Nome** | WhatsApp Cloud API |
| **Base URL** | `https://graph.facebook.com/v19.0` |
| **Documentação** | https://developers.facebook.com/docs/whatsapp/cloud-api |
| **Autenticação** | Bearer Token |

**Endpoints utilizados:**

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/{phone_id}/messages` | POST | Envia mensagem |

**Formatos suportados:**
- **Texto simples**
- **Lista Suspensa** (interactive list)
- **Carrossel** (interactive carousel)

---

## 🗄️ Banco de Dados

### Supabase (PostgreSQL)

| Campo | Valor |
|-------|-------|
| **Tipo** | PostgreSQL |
| **Database** | iTarget |
| **Tabelas principais** | `events`, `subscriptions`, `persons` |

**Tabelas utilizadas:**

| Tabela | Descrição | Campos principais |
|--------|-----------|-------------------|
| `events` | Eventos disponíveis | `id`, `title`, `image`, `type_activity` |
| `subscriptions` | Inscrições | `id`, `person_id`, `event_id`, `status` |
| `persons` | Usuários/Associados | `id`, `phone`, `email`, `has_annuity` |

---

## 🔐 Credenciais

| Sistema | Onde encontrar | Observação |
|---------|----------------|------------|
| iTarget API | Variáveis de ambiente do workflow n8n | `ITARGET_API_TOKEN` |
| WhatsApp API | Meta Developers Console | `WHATSAPP_PHONE_ID`, `WHATSAPP_TOKEN` |
| Supabase | Supabase Dashboard | `SUPABASE_URL`, `SUPABASE_KEY` |

---

## ⚠️ Tratamento de Erros

| Erro | Código | Tratamento |
|------|--------|------------|
| **Evento não encontrado** | 404 | "Ops! Esse evento não está mais disponível." |
| **Vagas esgotadas** | 400 | "Esse evento está lotado!" |
| **Pagamento falhou** | 402 | "O pagamento não foi processado. Tente outra forma." |
| **Usuário não encontrado** | 404 | "Não encontrei seu cadastro. Vamos fazer um novo?" |

---

## 🔄 Webhooks

| Webhook | Disparado quando | Payload |
|---------|------------------|---------|
| **Pagamento confirmado** | Pagamento aprovado | `{ "subscription_id": "123", "status": "paid" }` |
| **Inscrição cancelada** | Usuário cancela | `{ "subscription_id": "123", "status": "cancelled" }` |

---

## 📋 Estrutura de Telefone

**Padrão brasileiro:**
- Formato completo: `558596635554` (código país + DDD + número)
- Formato exibição: `(85) 96635-554`

**Normalização:**
```javascript
const rawPhone = input.phone;
const digits = rawPhone.replace(/\D/g, '');
const phone = digits.startsWith('55') ? digits : `55${digits}`;
```

---

**Última atualização:** 05/02/2025
