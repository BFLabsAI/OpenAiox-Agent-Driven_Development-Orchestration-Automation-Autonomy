#!/usr/bin/env bash
set -euo pipefail

# bf-send-whatsapp.sh
# Envia mensagem WhatsApp via `openclaw message send` com normalização de número e retry simples.
# Uso:
#   bf-send-whatsapp.sh "<numero cru>" "mensagem completa aqui"

if [[ $# -lt 2 ]]; then
  echo "Uso: $0 <numero> <mensagem>" >&2
  exit 1
fi

RAW_NUMBER="$1"
shift
MESSAGE="$*"

normalize_number() {
  local raw="$1"

  # 1) remove tudo que não for dígito
  raw="${raw//[^0-9]/}"

  # 2) remove 0 inicial, se existir
  raw="${raw#0}"

  # 3) se já tiver começando com 55 e tamanho 13, mantém
  if [[ ${#raw} -eq 13 && ${raw:0:2} == "55" ]]; then
    echo "$raw"
    return 0
  fi

  # 4) se tiver 11 dígitos (DDD + número), prefixa 55
  if [[ ${#raw} -eq 11 ]]; then
    echo "55${raw}"
    return 0
  fi

  # 5) fallback: retorna como veio
  echo "$raw"
}

NUMBER1="$(normalize_number "$RAW_NUMBER")"

echo "[bf-send-whatsapp] Tentando enviar para: $NUMBER1" >&2
if openclaw message send --channel whatsapp --target "$NUMBER1" --message "$MESSAGE"; then
  echo "[bf-send-whatsapp] Enviado com sucesso para $NUMBER1" >&2
  exit 0
fi

# Retry simples com formato alternativo (+E.164)
NUMBER2="+${NUMBER1}"
echo "[bf-send-whatsapp] Primeira tentativa falhou. Tentando formato alternativo: $NUMBER2" >&2
if openclaw message send --channel whatsapp --target "$NUMBER2" --message "$MESSAGE"; then
  echo "[bf-send-whatsapp] Enviado com sucesso para $NUMBER2" >&2
  exit 0
fi

echo "[bf-send-whatsapp] Falha ao enviar em ambos formatos ($NUMBER1 / $NUMBER2)." >&2
exit 1
