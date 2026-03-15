#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="${ROOT_DIR:-$(pwd)}"
DB_PATH="${DB_PATH:-$ROOT_DIR/Analytics/meta-ads/metaads_entities.db}"
OUT_DIR="${OUT_DIR:-$ROOT_DIR/Analytics/meta-ads/backups}"

if [[ ! -f "$DB_PATH" ]]; then
  echo "DB not found: $DB_PATH"
  exit 1
fi

mkdir -p "$OUT_DIR"
stamp="$(date +%Y%m%d-%H%M%S)"
out="$OUT_DIR/metaads_entities.$stamp.db"
cp "$DB_PATH" "$out"

echo "Backup created: $out"
