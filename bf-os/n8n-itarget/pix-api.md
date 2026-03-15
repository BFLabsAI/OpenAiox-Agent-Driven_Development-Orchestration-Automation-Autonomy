# PIX via WhatsApp Business Platform

## Status validado

O envio de `PIX copia e cola` no fluxo de pagamentos do WhatsApp **foi testado com sucesso** usando a API oficial.

Resultado do teste:

- HTTP `200`
- envio aceito pela API
- `message_id`: `wamid.HBgMNTU4NTk3NDgxOTEzFQIAERgSNDI4N0E2QUNDMTA2NkJENzA2AA==`

Observacao importante:

- a chamada em `v21.0` foi auto-upgradada pela Meta para `v22.0`
- o endpoint recomendado para usar agora e `v22.0`

## cURL validado

Este foi o `cURL` testado com sucesso:

```bash
curl -X POST "https://graph.facebook.com/v22.0/910621592123781/messages" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{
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
  }'
```

## Payload aceito

Estrutura que funcionou:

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

## Significado dos campos

- `type: "interactive"`: envio de mensagem interativa
- `interactive.type: "order_details"`: fluxo de pagamento/pedido do WhatsApp
- `action.name: "review_and_pay"`: acao de revisar e pagar
- `payment_type: "br"`: fluxo de pagamento Brasil
- `payment_settings[].type: "pix_dynamic_code"`: PIX offsite com codigo copia e cola
- `pix_dynamic_code.code`: conteudo completo do codigo PIX
- `total_amount.value: 500` com `offset: 100`: representa `R$ 5,00`

## Observacoes praticas

- o formato acima foi aceito pela API real
- o numero de destino usado no teste foi `558597481913`
- o `phone_number_id` usado no teste foi `910621592123781`
- a chave usada no teste foi do tipo `EVP`
- a API retornou sucesso sem necessidade de alterar a estrutura acima

## Fora da janela de 24 horas

Este teste validou o fluxo `interactive.order_details`.

Para conversa fora da janela de 24 horas, o fluxo correto continua sendo `template` com botao `order_details`.

## Seguranca

O token usado no teste ficou exposto durante a sessao. Ele deve ser rotacionado apos o uso.

## Fontes

- <https://developers.facebook.com/documentation/business-messaging/whatsapp/payments/payments-br/orders>
- <https://developers.facebook.com/documentation/business-messaging/whatsapp/payments/payments-br/offsite-pix>
- <https://docs.360dialog.com/docs/messaging/payments-api-brazil-only/how-to-use-payments-api>
