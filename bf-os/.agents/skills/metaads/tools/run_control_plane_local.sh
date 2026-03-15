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
READY_TIMEOUT_SECONDS="${READY_TIMEOUT_SECONDS:-30}"
STATUS_INTERVAL_SECONDS="${STATUS_INTERVAL_SECONDS:-15}"
TAIL_LINES="${TAIL_LINES:-40}"
STOP_ON_EXIT="${STOP_ON_EXIT:-false}"

_cleanup() {
  local rc=$?
  if [[ -n "${STATUS_PID:-}" ]] && kill -0 "$STATUS_PID" 2>/dev/null; then
    kill "$STATUS_PID" 2>/dev/null || true
  fi
  if [[ -n "${TAIL_PID:-}" ]] && kill -0 "$TAIL_PID" 2>/dev/null; then
    kill "$TAIL_PID" 2>/dev/null || true
  fi

  if [[ "$STOP_ON_EXIT" == "true" ]]; then
    ROOT_DIR="$ROOT_DIR" PID_FILE="$PID_FILE" "$SCRIPT_DIR/stop_control_plane.sh" || true
  fi
  exit "$rc"
}
trap _cleanup EXIT INT TERM

echo "Launching control plane..."
ROOT_DIR="$ROOT_DIR" HOST="$HOST" PORT="$PORT" LOG_FILE="$LOG_FILE" PID_FILE="$PID_FILE" \
  "$SCRIPT_DIR/start_control_plane.sh"

ready=false
for _ in $(seq 1 "$READY_TIMEOUT_SECONDS"); do
  if curl -fsS --max-time 2 "$BASE_URL/health" >/dev/null 2>&1; then
    ready=true
    break
  fi
  sleep 1
done

if [[ "$ready" != "true" ]]; then
  echo "Control plane failed readiness check within ${READY_TIMEOUT_SECONDS}s."
  echo "Inspect logs: $LOG_FILE"
  exit 1
fi

echo
echo "Control plane is ready."
echo "UI:            $BASE_URL/app"
echo "Health:        $BASE_URL/health"
echo "Policy:        $BASE_URL/policy"
echo "Metrics:       $BASE_URL/metrics"
echo "Alerts:        $BASE_URL/alerts/health"
echo "Action logs:   $BASE_URL/logs/actions?limit=50"
echo "PID file:      $PID_FILE"
echo "Log file:      $LOG_FILE"
echo
echo "Tip: set STOP_ON_EXIT=true to stop server when this launcher exits."
echo

_print_status_line() {
  local ts health_ok alerts reqs
  ts="$(date +"%Y-%m-%d %H:%M:%S")"
  health_ok="$(
    curl -fsS --max-time 2 "$BASE_URL/health" 2>/dev/null \
      | jq -r '.ok // false' 2>/dev/null || echo "unreachable"
  )"
  alerts="$(
    curl -fsS --max-time 2 "$BASE_URL/alerts/health" 2>/dev/null \
      | jq -r '(.alerts | length) // 0' 2>/dev/null || echo "?"
  )"
  reqs="$(
    curl -fsS --max-time 2 "$BASE_URL/metrics" 2>/dev/null \
      | awk '/^control_plane_requests_total / {print $2; exit}' || true
  )"
  reqs="${reqs:-?}"
  echo "[status $ts] health=$health_ok alerts=$alerts requests_total=$reqs"
}

(
  while true; do
    _print_status_line
    sleep "$STATUS_INTERVAL_SECONDS"
  done
) &
STATUS_PID=$!

echo "Tailing control plane log (Ctrl+C to exit launcher)..."
tail -n "$TAIL_LINES" -F "$LOG_FILE" &
TAIL_PID=$!
wait "$TAIL_PID"
