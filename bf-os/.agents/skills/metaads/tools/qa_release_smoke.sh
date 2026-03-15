#!/usr/bin/env bash
set -euo pipefail

# APMS release smoke validation for STORY-APMS-001.8
# Requires:
#   - .env with META_ADS_ACCOUNT_ID
#   - CONTROL_PLANE_API_KEY configured (env)
#   - jq, curl, uv

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8801}"
ACCOUNT_ID="${META_ADS_ACCOUNT_ID:-}"
ADMIN_KEY="${CONTROL_PLANE_ADMIN_KEY:-${CONTROL_PLANE_API_KEY:-}}"
ROLE_ADMIN="${ROLE_ADMIN:-admin}"
ROLE_OPERATOR="${ROLE_OPERATOR:-operator}"
ROLE_VIEWER="${ROLE_VIEWER:-viewer}"

if [[ -z "$ACCOUNT_ID" ]]; then
  echo "META_ADS_ACCOUNT_ID is required"
  exit 1
fi
if [[ -z "$ADMIN_KEY" ]]; then
  echo "CONTROL_PLANE_ADMIN_KEY or CONTROL_PLANE_API_KEY is required"
  exit 1
fi
export CONTROL_PLANE_ALLOWED_ACCOUNT_IDS="${CONTROL_PLANE_ALLOWED_ACCOUNT_IDS:-$ACCOUNT_ID}"
export CONTROL_PLANE_KILL_SWITCH="${CONTROL_PLANE_KILL_SWITCH:-false}"
export CONTROL_PLANE_BLOCK_RESUME="${CONTROL_PLANE_BLOCK_RESUME:-false}"
cleanup() {
  if [[ -n "${PID:-}" ]]; then
    kill "$PID" >/dev/null 2>&1 || true
    wait "$PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT

echo "[1/6] Start control plane API..."
uv run BF-OS/.agents/skills/metaads/tools/ControlPlaneApi.py --host "$HOST" --port "$PORT" >/tmp/metaads-qa.log 2>&1 &
PID=$!
sleep 2

echo "[2/6] Health and policy..."
curl -sf "http://$HOST:$PORT/health" | jq '.ok == true' | rg -q "true"
curl -sf "http://$HOST:$PORT/policy" | jq '.require_auth == true and .api_key_configured == true' | rg -q "true"
curl -sf "http://$HOST:$PORT/guardrails" | jq '.guardrails.allowed_account_ids | length >= 1' | rg -q "true"
curl -sf "http://$HOST:$PORT/metrics" | rg -q "^control_plane_requests_total "
curl -sf "http://$HOST:$PORT/alerts/health" | jq 'has("ok") and has("alerts")' | rg -q "true"
curl -sf "http://$HOST:$PORT/logs/actions/export?limit=10" | rg -q "^id,action,entity_type"

echo "[2b/6] Create DB operator key..."
key_create="$(curl -sf -X POST "http://$HOST:$PORT/auth/keys/create" \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "X-Operator-Role: $ROLE_ADMIN" \
  -H "Content-Type: application/json" \
  -d "{\"role\":\"operator\",\"label\":\"qa-smoke\",\"account_ids\":[\"$ACCOUNT_ID\"],\"allow_global\":false}")"
OPERATOR_KEY="$(echo "$key_create" | jq -r '.api_key')"
OPERATOR_KEY_ID="$(echo "$key_create" | jq -r '.key_id')"
test -n "$OPERATOR_KEY"
test -n "$OPERATOR_KEY_ID"

echo "[3/6] Verify auth enforcement..."
curl -s -o /tmp/apms-qa-unauth.json -w "%{http_code}" -X POST "http://$HOST:$PORT/sync" >/tmp/apms-qa-unauth.code
rg -q "401" /tmp/apms-qa-unauth.code

echo "[4/6] Verify role enforcement..."
curl -s -o /tmp/apms-qa-forbidden.json -w "%{http_code}" \
  -X POST "http://$HOST:$PORT/campaigns/pause" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" \
  -H "Content-Type: application/json" \
  -d "{\"account_id\":\"$ACCOUNT_ID\",\"campaign_id\":\"123\",\"confirm\":true}" >/tmp/apms-qa-forbidden.code
rg -q "403" /tmp/apms-qa-forbidden.code

echo "[5/6] Verify operator-safe write actions..."
curl -sf -X POST "http://$HOST:$PORT/reports/generate?account_id=$ACCOUNT_ID&days=1" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" | jq '.ok == true' | rg -q "true"
curl -s -o /tmp/apms-qa-allowlist-denied.json -w "%{http_code}" \
  -X POST "http://$HOST:$PORT/reports/generate?account_id=act_000000000000001&days=1" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" >/tmp/apms-qa-allowlist-denied.code
rg -q "403" /tmp/apms-qa-allowlist-denied.code

curl -sf -X POST "http://$HOST:$PORT/reports/generate-scheduled?account_id=$ACCOUNT_ID" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" | jq '.ok == true' | rg -q "true"
curl -s -o /tmp/apms-qa-scopedenied.json -w "%{http_code}" \
  -X POST "http://$HOST:$PORT/sync" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" >/tmp/apms-qa-scopedenied.code
rg -q "403" /tmp/apms-qa-scopedenied.code
curl -sf -X POST "http://$HOST:$PORT/creatives/link-campaign" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" \
  -H "Content-Type: application/json" \
  -d "{\"creative_id\":\"qa_creative_1\",\"campaign_id\":\"qa_campaign_1\",\"account_id\":\"$ACCOUNT_ID\",\"relation_type\":\"attached\"}" \
  | jq '.ok == true' | rg -q "true"
curl -sf -X POST "http://$HOST:$PORT/creatives/validate" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" \
  -H "Content-Type: application/json" \
  -d "{\"creative_id\":\"qa_creative_1\",\"account_id\":\"$ACCOUNT_ID\"}" \
  | jq 'has("validation")' | rg -q "true"
curl -sf "http://$HOST:$PORT/creatives/lineage?creative_id=qa_creative_1&account_id=$ACCOUNT_ID" \
  -H "Authorization: Bearer $ADMIN_KEY" \
  | jq 'has("data")' | rg -q "true"

echo "[6/6] Verify operator/admin command boundaries..."
curl -s -o /tmp/apms-qa-viewerforbidden.json -w "%{http_code}" \
  -X POST "http://$HOST:$PORT/operator/command" \
  -H "Authorization: Bearer invalid-key" \
  -H "X-Operator-Role: $ROLE_VIEWER" \
  -H "Content-Type: application/json" \
  -d "{\"account_id\":\"$ACCOUNT_ID\",\"command\":\"list campaigns\"}" >/tmp/apms-qa-viewerforbidden.code
rg -q "401" /tmp/apms-qa-viewerforbidden.code

curl -sf -X POST "http://$HOST:$PORT/operator/command" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" \
  -H "Content-Type: application/json" \
  -d "{\"account_id\":\"$ACCOUNT_ID\",\"command\":\"list campaigns\"}" | jq '.intent == "list_campaigns"' | rg -q "true"

curl -s -o /tmp/apms-qa-opforbidden.json -w "%{http_code}" \
  -X POST "http://$HOST:$PORT/operator/command" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" \
  -H "Content-Type: application/json" \
  -d "{\"account_id\":\"$ACCOUNT_ID\",\"command\":\"confirm pause campaign 123\"}" >/tmp/apms-qa-opforbidden.code
rg -q "403" /tmp/apms-qa-opforbidden.code

echo "[6b/6] Verify revocation path..."
curl -sf -X POST "http://$HOST:$PORT/auth/keys/revoke" \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "X-Operator-Role: $ROLE_ADMIN" \
  -H "Content-Type: application/json" \
  -d "{\"key_id\":\"$OPERATOR_KEY_ID\"}" | jq '.ok == true' | rg -q "true"
curl -s -o /tmp/apms-qa-revoked.json -w "%{http_code}" \
  -X POST "http://$HOST:$PORT/reports/generate?account_id=$ACCOUNT_ID&days=1" \
  -H "Authorization: Bearer $OPERATOR_KEY" \
  -H "X-Operator-Role: $ROLE_OPERATOR" >/tmp/apms-qa-revoked.code
rg -q "401" /tmp/apms-qa-revoked.code

echo "[6c/6] Verify session lifecycle..."
scoped_key_for_session="$(curl -sf -X POST "http://$HOST:$PORT/auth/keys/create" \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "X-Operator-Role: $ROLE_ADMIN" \
  -H "Content-Type: application/json" \
  -d "{\"role\":\"operator\",\"label\":\"qa-session-scope\",\"account_ids\":[\"$ACCOUNT_ID\"],\"allow_global\":false}")"
SCOPED_SESSION_KEY="$(echo "$scoped_key_for_session" | jq -r '.api_key')"
test -n "$SCOPED_SESSION_KEY"

scoped_sess_create="$(curl -sf -X POST "http://$HOST:$PORT/auth/session/create" \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "X-Operator-Role: $ROLE_ADMIN" \
  -H "Content-Type: application/json" \
  -d "{\"api_key\":\"$SCOPED_SESSION_KEY\",\"ttl_hours\":2}")"
SCOPED_SESSION_ID="$(echo "$scoped_sess_create" | jq -r '.session_id')"
test -n "$SCOPED_SESSION_ID"
curl -sf -X POST "http://$HOST:$PORT/reports/generate?account_id=$ACCOUNT_ID&days=1" \
  -H "X-Session-Token: $SCOPED_SESSION_ID" | jq '.ok == true' | rg -q "true"
curl -s -o /tmp/apms-qa-scopedsession-denied.json -w "%{http_code}" \
  -X POST "http://$HOST:$PORT/sync" \
  -H "X-Session-Token: $SCOPED_SESSION_ID" >/tmp/apms-qa-scopedsession-denied.code
rg -q "403" /tmp/apms-qa-scopedsession-denied.code

sess_create="$(curl -sf -X POST "http://$HOST:$PORT/auth/session/create" \
  -H "Authorization: Bearer $ADMIN_KEY" \
  -H "X-Operator-Role: $ROLE_ADMIN" \
  -H "Content-Type: application/json" \
  -d "{\"api_key\":\"$ADMIN_KEY\",\"ttl_hours\":2}")"
SESSION_ID="$(echo "$sess_create" | jq -r '.session_id')"
test -n "$SESSION_ID"
curl -sf "http://$HOST:$PORT/auth/session/me" \
  -H "X-Session-Token: $SESSION_ID" | jq '.role == "admin" and .source == "session"' | rg -q "true"
curl -sf -X POST "http://$HOST:$PORT/auth/session/revoke" \
  -H "X-Session-Token: $SESSION_ID" \
  -H "X-Operator-Role: $ROLE_ADMIN" | jq '.ok == true' | rg -q "true"
curl -s -o /tmp/apms-qa-sessionrevoked.json -w "%{http_code}" \
  -X POST "http://$HOST:$PORT/reports/generate?account_id=$ACCOUNT_ID&days=1" \
  -H "X-Session-Token: $SESSION_ID" >/tmp/apms-qa-sessionrevoked.code
rg -q "401" /tmp/apms-qa-sessionrevoked.code

echo "PASS: APMS release smoke checks succeeded."
