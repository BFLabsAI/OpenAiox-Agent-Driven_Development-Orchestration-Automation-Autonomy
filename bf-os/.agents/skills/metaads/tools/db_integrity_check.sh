#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="${ROOT_DIR:-$(pwd)}"
DB_PATH="${DB_PATH:-$ROOT_DIR/Analytics/meta-ads/metaads_entities.db}"

if [[ ! -f "$DB_PATH" ]]; then
  echo "DB not found: $DB_PATH"
  exit 1
fi
if ! command -v sqlite3 >/dev/null 2>&1; then
  echo "sqlite3 command not found"
  exit 1
fi

result="$(sqlite3 "$DB_PATH" "PRAGMA quick_check;")"
if [[ "$result" == "ok" ]]; then
  echo "PASS: quick_check ok"
  exit 0
fi

echo "FAIL: quick_check result: $result"
exit 1
