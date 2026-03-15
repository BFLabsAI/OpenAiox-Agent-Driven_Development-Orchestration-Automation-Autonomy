---
name: bf-send-whatsapp
description: "Helper skill to send WhatsApp messages via openclaw message send, with phone normalization and retry on target format. Use when BF asks to send a WhatsApp message to a number or contact, especially when the raw number may contain +, spaces, or formatting."
---

# BF WhatsApp Send Skill

This skill standardizes how to send WhatsApp messages via the CLI for BF.

## What it does

- Normaliza números de telefone em vários formatos (com `+`, DDD, espaços, traços).
- Converte para o formato que funcionou na tua instalação: **apenas dígitos**, com `55` na frente quando faltar.
- Tenta enviar a mensagem via:
  - `openclaw message send --channel whatsapp --target <normalized> --message "..."`
- Pode ser evoluída depois para:
  - escolher templates de mensagem
  - logar envios
  - integrar com listas de contatos.

## Como o agente deve usar

Quando BF pedir algo como:

- "manda isso pro número +55 (85) 9748-1913"
- "envia pro chaveirinho nesse número: 558584658124"

Siga este fluxo:

1. Gere o texto da mensagem com a voz do BF.
2. Chame o script desta skill para executar o envio:

   ```bash
   scripts/bf-send-whatsapp.sh "<raw-number>" "<mensagem completa>"
   ```

3. Se o script retornar erro, explique pro BF que o número pode não estar no WhatsApp ou o Gateway recusou, e peça para ele validar o número.

## Arquivos desta skill

- `scripts/bf-send-whatsapp.sh` — script principal de envio WhatsApp com normalização + retry.

O agente pode ler esse script se precisar ajustar o comportamento, mas o fluxo principal é: **usar o script para enviar** em vez de montar o comando na mão toda vez.
