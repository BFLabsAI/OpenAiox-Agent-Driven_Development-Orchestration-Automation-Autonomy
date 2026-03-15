#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="${ROOT_DIR:-$(pwd)}"
DOMAIN="${DOMAIN:-}"
OUT_DIR="${OUT_DIR:-$ROOT_DIR/Analytics/meta-ads/deploy}"

if [[ -z "$DOMAIN" ]]; then
  echo "DOMAIN is required. Example: DOMAIN=ads.example.com $0"
  exit 1
fi

mkdir -p "$OUT_DIR"
TPL_DIR="$ROOT_DIR/BF-OS/.agents/skills/metaads/tools/deploy"

sed "s#__DOMAIN__#$DOMAIN#g" "$TPL_DIR/Caddyfile.template" > "$OUT_DIR/Caddyfile"
sed "s#__DOMAIN__#$DOMAIN#g" "$TPL_DIR/nginx-metaads.conf.template" > "$OUT_DIR/nginx-metaads.conf"

echo "Rendered:"
echo "  $OUT_DIR/Caddyfile"
echo "  $OUT_DIR/nginx-metaads.conf"
