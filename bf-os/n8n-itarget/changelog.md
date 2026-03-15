# Changelog

## 2026-03-07

Este documento registra o que foi implementado, validado e ajustado no fluxo `n8n-itarget` para pagamentos e envio via WhatsApp Cloud API.

## Resumo

Foram consolidados quatro blocos principais:

- envio de PIX nativo via `order_details`
- envio de boleto via `document` e via `order_details` com `digitable_line`
- upload de base64 para URL pública via Supabase Storage + Edge Function
- normalizacao e montagem de payloads no n8n com `Code` nodes

## 1. Skill ativada

Skill usada neste trabalho:

- `.agents/skills/whatsapp-cloud-api/SKILL.md`

Contexto aplicado:

- endpoint principal de mensagens do WhatsApp Cloud API
- mensagens `interactive.order_details`
- fluxo de pagamentos Brasil
- webhooks e estados de mensagem

## 2. PIX via WhatsApp Cloud API

### 2.1 Descoberta inicial

Inicialmente foi considerado o envio de `PIX copia e cola` como mensagem `text`, mas a documentacao de pagamentos Brasil mostrou que, para a experiencia nativa, o formato correto e:

- `interactive.type = "order_details"`
- `payment_settings[].type = "pix_dynamic_code"`

### 2.2 Teste real validado

Foi testado com sucesso o envio de uma mensagem de pagamento PIX nativa para o numero:

- `558597481913`

Usando:

- `phone_number_id`: `910621592123781`
- endpoint efetivo: `v22.0`

Payload validado:

```json
{
  "messaging_product": "whatsapp",
  "recipient_type": "individual",
  "to": "558597481913",
  "type": "interactive",
  "interactive": {
    "type": "order_details",
    "body": {
      "text": "Detalhes do seu pagamento"
    },
    "action": {
      "name": "review_and_pay",
      "parameters": {
        "reference_id": "pedido-500",
        "type": "digital-goods",
        "payment_type": "br",
        "payment_settings": [
          {
            "type": "pix_dynamic_code",
            "pix_dynamic_code": {
              "code": "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D",
              "merchant_name": "Fulano de Tal",
              "key": "123e4567-e12b-12d1-a456-426655440000",
              "key_type": "EVP"
            }
          }
        ],
        "currency": "BRL",
        "total_amount": {
          "value": 500,
          "offset": 100
        },
        "order": {
          "status": "pending",
          "items": [
            {
              "retailer_id": "item-1",
              "name": "Pagamento",
              "amount": {
                "value": 500,
                "offset": 100
              },
              "quantity": 1
            }
          ],
          "subtotal": {
            "value": 500,
            "offset": 100
          }
        }
      }
    }
  }
}
```

Resultado do teste:

- HTTP `200`
- mensagem aceita pela API
- `message_id`: `wamid.HBgMNTU4NTk3NDgxOTEzFQIAERgSNDI4N0E2QUNDMTA2NkJENzA2AA==`

### 2.3 Documentacao criada

Foi criado e depois atualizado o documento:

- [pix-api.md](/Users/brunofalcao/Desktop/Aplicações/AIOS BF-HUB/BF-OS/n8n-itarget/pix-api.md)

Esse arquivo registra:

- diferenca entre `text` comum e fluxo nativo de pagamentos Brasil
- payload validado em `v22.0`
- pre-requisitos e observacoes de `Payments Brazil`

## 3. Boleto via WhatsApp Cloud API

### 3.1 Envio de PDF como documento

Foi testado com sucesso o envio do boleto como mensagem `document` usando URL publica.

URL testada:

```text
http://demo.api.teste.itarget.com.br/api/payments/bank/print?token=eyJudW1iZXIiOiI5OTk5NTM0OSIsImFjY291bnRSZWNlaXZlSWRzIjpbMzgwODddLCJnYXRld2F5SWQiOjI5fQ%3D%3D
```

Payload validado:

```json
{
  "messaging_product": "whatsapp",
  "to": "558597481913",
  "type": "document",
  "document": {
    "link": "http://demo.api.teste.itarget.com.br/api/payments/bank/print?token=eyJudW1iZXIiOiI5OTk5NTM0OSIsImFjY291bnRSZWNlaXZlSWRzIjpbMzgwODddLCJnYXRld2F5SWQiOjI5fQ%3D%3D",
    "caption": "Segue seu boleto em PDF.",
    "filename": "boleto.pdf"
  }
}
```

Resultado:

- HTTP `200`
- documento entregue ao WhatsApp de teste
- `message_id`: `wamid.HBgMNTU4NTk3NDgxOTEzFQIAERgSQkFBMUU5M0JGNTY4MTc2QURFAA==`

### 3.2 Boleto nativo via `order_details`

Foi consultada a documentacao de `Payments Brazil / Boleto`.

Conclusao validada:

- o campo correto e `payment_settings[].boleto.digitable_line`
- nao e `code`

Estrutura correta:

```json
{
  "type": "boleto",
  "boleto": {
    "digitable_line": "..."
  }
}
```

### 3.3 Regras de validacao descobertas por teste

A API da Meta retornou os seguintes erros durante os testes com linhas digitaveis invalidas:

- `requires a length of at most, 48`
- `requires a length of at least, 47`

Conclusao pratica:

- a `digitable_line` precisa chegar ao endpoint com `47` ou `48` caracteres
- em varios casos foi necessario remover espacos e pontuacao
- a linha digitavel precisa estar no formato exato aceito pela Meta

### 3.4 Linha digitavel que funcionou

Linha recebida:

```text
34191.09735 26118.772933 85334.580009 9 14730000010000
```

Linha normalizada usada com sucesso:

```text
34191097352611877293385334580009914730000010000
```

Payload validado:

```json
{
  "messaging_product": "whatsapp",
  "recipient_type": "individual",
  "to": "558597481913",
  "type": "interactive",
  "interactive": {
    "type": "order_details",
    "body": {
      "text": "Detalhes do seu pagamento"
    },
    "action": {
      "name": "review_and_pay",
      "parameters": {
        "reference_id": "boleto-10000-test",
        "type": "digital-goods",
        "payment_type": "br",
        "payment_settings": [
          {
            "type": "boleto",
            "boleto": {
              "digitable_line": "34191097352611877293385334580009914730000010000"
            }
          }
        ],
        "currency": "BRL",
        "total_amount": {
          "value": 10000,
          "offset": 100
        },
        "order": {
          "status": "pending",
          "tax": {
            "value": 0,
            "offset": 100,
            "description": "boleto"
          },
          "items": [
            {
              "retailer_id": "1234567",
              "name": "Pagamento",
              "amount": {
                "value": 10000,
                "offset": 100
              },
              "quantity": 1
            }
          ],
          "subtotal": {
            "value": 10000,
            "offset": 100
          }
        }
      }
    }
  }
}
```

Resultado:

- HTTP `200`
- mensagem nativa de boleto aceita pela Meta
- `message_id`: `wamid.HBgMNTU4NTk3NDgxOTEzFQIAERgSMzVCOEI3ODNCQkE5QTgwMjE0AA==`

## 4. Supabase Storage para transformar base64 em URL publica

### 4.1 Decisao de arquitetura

Foi avaliado o uso de Cloudinary, mas a decisao final foi manter tudo em Supabase para evitar dependencias externas e limites adicionais.

### 4.2 Bucket criado

Bucket publico criado:

- `itarget-qr-codes`

Status:

- publico
- usado para armazenar QR codes e arquivos subidos via base64

### 4.3 Edge Function criada

Edge Function publicada:

- `itarget-upload-base64`

Projeto:

- `https://iixeygzkgfwetchjvpvo.supabase.co`

Comportamento final:

- recebe JSON com `base64`
- faz upload no bucket `itarget-qr-codes`
- devolve `publicUrl`

### 4.4 Ajuste de autenticacao

Inicialmente a function exigia JWT.

Problema encontrado:

- `Authorization failed`
- `Invalid JWT`

Solucao aplicada:

- redeploy com `--no-verify-jwt`
- a function passou a aceitar `POST` simples sem JWT

### 4.5 Teste real validado

Teste de upload de PNG base64 realizado com sucesso.

Resposta validada:

```json
{
  "bucket": "itarget-qr-codes",
  "path": "n8n-test/1772820389127-test-public.png",
  "publicUrl": "https://iixeygzkgfwetchjvpvo.supabase.co/storage/v1/object/public/itarget-qr-codes/n8n-test/1772820389127-test-public.png",
  "mimeType": "image/png",
  "size": 68
}
```

## 5. Code nodes e payloads no n8n

### 5.1 Extracao de gateway ID para boleto

Foi definido `Code` node para localizar o `gatewayId` do boleto independentemente da ordem:

```javascript
const item = $input.first().json;
const methods = Array.isArray(item.data) ? item.data : [];
const boleto = methods.find(method => method.type === 'bankPayment');
return [{ gatewayIdBoleto: boleto?.gatewayId ?? null }];
```

### 5.2 Extracao de gateway ID para PIX

```javascript
const item = $input.first().json;
const methods = Array.isArray(item.data) ? item.data : [];
const pix = methods.find(method => method.type === 'pix');
return [{ gatewayIdPix: pix?.gatewayId ?? null }];
```

### 5.3 Extracao de URL de boleto a partir de HTML

Foi identificado um caso em que o HTML nao continha a linha digitavel, apenas um redirect para PDF.

Code node util para extrair a URL:

```javascript
const html = $input.first().json.data || '';
const match = html.match(/window\.location\s*=\s*"([^"]+)"/i);
const boletoUrl = match ? match[1].replace(/amp;/g, '') : null;
return [{ boletoUrl }];
```

Conclusao desse caso:

- o HTML nao carregava a linha digitavel
- apenas a URL final do PDF

### 5.4 Montagem de body PIX para evento unico

Foi ajustado `Code` node para um evento unico, gerando apenas o body oficial da Meta:

- `interactive.order_details`
- `pix_dynamic_code`
- um unico item em `order.items`

### 5.5 Montagem de body boleto para duas mensagens

Foi definido um `Code` node que devolve:

- `boletoLineBody`
- `boletoFileBody`

Exemplo final:

```javascript
const item = $input.first().json;

const eventAmountCents = Math.round(Number(item.event_amount || 0) * 100);

const boletoLineBody = {
  messaging_product: 'whatsapp',
  recipient_type: 'individual',
  to: item.phone,
  type: 'interactive',
  interactive: {
    type: 'order_details',
    body: {
      text: 'Detalhes do seu pagamento',
    },
    action: {
      name: 'review_and_pay',
      parameters: {
        reference_id: `itarget-boleto-${Date.now()}`,
        type: 'digital-goods',
        payment_type: 'br',
        payment_settings: [
          {
            type: 'boleto',
            boleto: {
              digitable_line: item.digitable_line,
            },
          },
        ],
        currency: 'BRL',
        total_amount: {
          value: eventAmountCents,
          offset: 100,
        },
        order: {
          status: 'pending',
          tax: {
            value: 0,
            offset: 100,
            description: 'boleto',
          },
          items: [
            {
              retailer_id: 'item-1',
              name: item.title_event || 'Pagamento',
              amount: {
                value: eventAmountCents,
                offset: 100,
              },
              quantity: 1,
            },
          ],
          subtotal: {
            value: eventAmountCents,
            offset: 100,
          },
        },
      },
    },
  },
};

const boletoFileBody = {
  messaging_product: 'whatsapp',
  to: item.phone,
  type: 'document',
  document: {
    link: item.boleto_url,
    caption: 'Segue seu boleto em PDF.',
    filename: 'boleto.pdf',
  },
};

return [
  {
    boletoLineBody,
    boletoFileBody,
  },
];
```

Uso no `HTTP Request` do n8n:

- primeira mensagem: `{{$json.boletoLineBody}}`
- segunda mensagem: `{{$json.boletoFileBody}}`

## 6. Pontos importantes consolidados

### 6.1 WhatsApp API

- `v22.0` deve ser usada nos testes atuais
- `order_details` foi validado tanto para `pix_dynamic_code` quanto para `boleto`
- para boleto, a `digitable_line` precisa respeitar o tamanho aceito pela Meta

### 6.2 PIX

- `payment_settings[].type = "pix_dynamic_code"`
- `pix_dynamic_code.code` leva o codigo copia e cola
- `merchant_name`, `key` e `key_type` podem ser necessarios conforme o payload validado

### 6.3 Boleto

- `payment_settings[].type = "boleto"`
- `boleto.digitable_line` e o campo correto
- o PDF do boleto pode ser enviado separadamente como `document`

### 6.4 Supabase

- bucket ativo: `itarget-qr-codes`
- edge function ativa: `itarget-upload-base64`
- aceita `POST` simples sem JWT

## 7. Arquivos alterados ou criados

Arquivos criados/atualizados nesta frente:

- [pix-api.md](/Users/brunofalcao/Desktop/Aplicações/AIOS BF-HUB/BF-OS/n8n-itarget/pix-api.md)
- [changelog.md](/Users/brunofalcao/Desktop/Aplicações/AIOS BF-HUB/BF-OS/n8n-itarget/changelog.md)

## 8. Observacao de seguranca

Durante os testes, um token de acesso da Meta foi exposto na conversa.

Acao recomendada:

- rotacionar esse token
- preferir guardar segredos em credenciais do n8n ou variaveis seguras
