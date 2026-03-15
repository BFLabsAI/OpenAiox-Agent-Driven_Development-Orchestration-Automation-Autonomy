#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="${ROOT_DIR:-$(pwd)}"
ENV_FILE="${ENV_FILE:-$ROOT_DIR/.env}"
APPLY="${APPLY:-false}"

gen_key() {
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex 32
    return
  fi
  if command -v python3 >/dev/null 2>&1; then
    python3 -c "import secrets; print(secrets.token_hex(32))"
    return
  fi
  echo "No key generator available (openssl/python3)." >&2
  exit 1
}

new_key="$(gen_key)"
echo "Generated CONTROL_PLANE_ADMIN_KEY:"
echo "$new_key"

if [[ "$APPLY" != "true" ]]; then
  echo "Dry run only. To write into .env: APPLY=true $0"
  exit 0
fi

if [[ ! -f "$ENV_FILE" ]]; then
  echo ".env not found: $ENV_FILE"
  exit 1
fi

backup="$ENV_FILE.bak.$(date +%Y%m%d%H%M%S)"
cp "$ENV_FILE" "$backup"

if rg -q '^CONTROL_PLANE_ADMIN_KEY=' "$ENV_FILE"; then
  sed -i '' "s#^CONTROL_PLANE_ADMIN_KEY=.*#CONTROL_PLANE_ADMIN_KEY=$new_key#g" "$ENV_FILE"
else
  printf "\nCONTROL_PLANE_ADMIN_KEY=%s\n" "$new_key" >> "$ENV_FILE"
fi

# Backward compatibility for existing scripts/docs that still read CONTROL_PLANE_API_KEY.
if rg -q '^CONTROL_PLANE_API_KEY=' "$ENV_FILE"; then
  sed -i '' "s#^CONTROL_PLANE_API_KEY=.*#CONTROL_PLANE_API_KEY=$new_key#g" "$ENV_FILE"
else
  printf "CONTROL_PLANE_API_KEY=%s\n" "$new_key" >> "$ENV_FILE"
fi

if ! rg -q '^CONTROL_PLANE_REQUIRE_AUTH=' "$ENV_FILE"; then
  printf "CONTROL_PLANE_REQUIRE_AUTH=true\n" >> "$ENV_FILE"
fi

echo "Updated: $ENV_FILE"
echo "Backup: $backup"
echo "Restart control plane after rotation."
