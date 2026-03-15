#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="${ROOT_DIR:-$(pwd)}"
DB_PATH="${DB_PATH:-$ROOT_DIR/Analytics/meta-ads/metaads_entities.db}"
BACKUP_PATH="${1:-}"

if [[ -z "$BACKUP_PATH" ]]; then
  echo "Usage: $0 /path/to/backup.db"
  exit 1
fi
if [[ ! -f "$BACKUP_PATH" ]]; then
  echo "Backup not found: $BACKUP_PATH"
  exit 1
fi

mkdir -p "$(dirname "$DB_PATH")"
if [[ -f "$DB_PATH" ]]; then
  safe="$DB_PATH.pre-restore.$(date +%Y%m%d-%H%M%S).bak"
  cp "$DB_PATH" "$safe"
  echo "Current DB backed up to: $safe"
fi

cp "$BACKUP_PATH" "$DB_PATH"
echo "DB restored from: $BACKUP_PATH"
