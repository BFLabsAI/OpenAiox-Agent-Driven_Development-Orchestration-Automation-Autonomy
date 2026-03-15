#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="${ROOT_DIR:-$(cd "$SCRIPT_DIR/../../../../.." && pwd)}"
HOST="${HOST:-0.0.0.0}"
PORT="${PORT:-8787}"
LOG_FILE="${LOG_FILE:-$ROOT_DIR/Analytics/meta-ads/control-plane.log}"
PID_FILE="${PID_FILE:-$ROOT_DIR/Analytics/meta-ads/control-plane.pid}"

mkdir -p "$(dirname "$LOG_FILE")"
mkdir -p "$(dirname "$PID_FILE")"
export UV_CACHE_DIR="${UV_CACHE_DIR:-$ROOT_DIR/.aiox/uv-cache}"
mkdir -p "$UV_CACHE_DIR"

if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$ROOT_DIR/.env"
  set +a
fi

CHAT_BRIDGE_SCRIPT="$ROOT_DIR/BF-OS/.agents/skills/metaads/tools/chat_bridge_local.sh"
export CONTROL_PLANE_REQUIRE_AUTH="${CONTROL_PLANE_REQUIRE_AUTH:-false}"
export CONTROL_PLANE_ALLOW_ANON_LOCAL_OPERATOR="${CONTROL_PLANE_ALLOW_ANON_LOCAL_OPERATOR:-true}"
export CONTROL_PLANE_ALLOW_ANON_CHAT="${CONTROL_PLANE_ALLOW_ANON_CHAT:-true}"
export CONTROL_PLANE_CHAT_DEFAULT_PROVIDER="${CONTROL_PLANE_CHAT_DEFAULT_PROVIDER:-codex}"
# Export path with proper quoting for spaces - use printf %q to escape
BRIDGE_ESCAPED=$(printf '%q' "$CHAT_BRIDGE_SCRIPT")
export CONTROL_PLANE_CHAT_BRIDGE_CODEX_CMD="${CONTROL_PLANE_CHAT_BRIDGE_CODEX_CMD:-$BRIDGE_ESCAPED codex}"
export CONTROL_PLANE_CHAT_BRIDGE_CLAUDE_CMD="${CONTROL_PLANE_CHAT_BRIDGE_CLAUDE_CMD:-$BRIDGE_ESCAPED claude}"

if [[ "${CONTROL_PLANE_REQUIRE_AUTH:-true}" == "true" && -z "${CONTROL_PLANE_ADMIN_KEY:-${CONTROL_PLANE_API_KEY:-}}" && -z "${CONTROL_PLANE_OPERATOR_KEY:-}" ]]; then
  echo "CONTROL_PLANE_ADMIN_KEY (or CONTROL_PLANE_API_KEY) is required when CONTROL_PLANE_REQUIRE_AUTH=true"
  exit 1
fi

if [[ -f "$PID_FILE" ]]; then
  old_pid="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [[ -n "$old_pid" ]] && kill -0 "$old_pid" 2>/dev/null; then
    echo "Control plane already running (pid=$old_pid)"
    exit 0
  fi
fi

echo "Starting control plane on $HOST:$PORT"
nohup uv run "$ROOT_DIR/BF-OS/.agents/skills/metaads/tools/ControlPlaneApi.py" --host "$HOST" --port "$PORT" >>"$LOG_FILE" 2>&1 &
pid=$!
disown "$pid" 2>/dev/null || true
echo "$pid" > "$PID_FILE"

if ! kill -0 "$pid" 2>/dev/null; then
  echo "Failed to start. Check $LOG_FILE"
  exit 1
fi

HEALTH_HOST="$HOST"
if [[ "$HOST" == "0.0.0.0" ]]; then
  HEALTH_HOST="127.0.0.1"
fi

for _ in $(seq 1 30); do
  if curl -sf "http://$HEALTH_HOST:$PORT/health" >/dev/null 2>&1; then
    echo "Started (pid=$pid), log=$LOG_FILE"
    echo "Open: http://127.0.0.1:$PORT/app"
    lan_ip="$(ipconfig getifaddr en0 2>/dev/null || true)"
    if [[ -n "$lan_ip" ]]; then
      echo "LAN : http://$lan_ip:$PORT/app"
    fi
    exit 0
  fi
  sleep 1
done

echo "Process started (pid=$pid) but health endpoint not ready in time. Check $LOG_FILE"
exit 1
