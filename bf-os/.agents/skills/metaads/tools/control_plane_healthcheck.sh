#!/usr/bin/env bash
set -euo pipefail

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8787}"
BASE="http://$HOST:$PORT"

echo "Checking $BASE/health ..."
curl -sf "$BASE/health" | jq '.ok, .security.require_auth, .security.api_key_configured'

echo "Checking $BASE/policy ..."
curl -sf "$BASE/policy" | jq '.require_auth, .api_key_configured, (.write_policy|keys|length)'

echo "Checking $BASE/metrics ..."
curl -sf "$BASE/metrics" | rg -n "^control_plane_requests_total|^control_plane_responses_total" | sed -n '1,5p'

echo "Checking $BASE/alerts/health ..."
curl -sf "$BASE/alerts/health" | jq '.ok, (.alerts|length)'

echo "PASS: control plane health + policy available."
