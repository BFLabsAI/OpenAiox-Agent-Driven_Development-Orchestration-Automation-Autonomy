#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT_DEFAULT="$(cd "$SCRIPT_DIR/../../../../.." && pwd)"

ROOT_DIR="${ROOT_DIR:-$REPO_ROOT_DEFAULT}"
HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8787}"
BASE_URL="http://$HOST:$PORT"
LOG_FILE="${LOG_FILE:-$ROOT_DIR/Analytics/meta-ads/control-plane.log}"
PID_FILE="${PID_FILE:-$ROOT_DIR/Analytics/meta-ads/control-plane.pid}"
TAIL_LINES="${TAIL_LINES:-30}"

ROOT_DIR="$ROOT_DIR" PID_FILE="$PID_FILE" "$SCRIPT_DIR/stop_control_plane.sh"

if curl -fsS --max-time 2 "$BASE_URL/health" >/dev/null 2>&1; then
  echo "Warning: $BASE_URL/health still responds after stop."
else
  echo "Control plane is no longer reachable on $BASE_URL."
fi

if [[ -f "$LOG_FILE" ]]; then
  echo
  echo "Recent log tail ($LOG_FILE):"
  tail -n "$TAIL_LINES" "$LOG_FILE" || true
fi
