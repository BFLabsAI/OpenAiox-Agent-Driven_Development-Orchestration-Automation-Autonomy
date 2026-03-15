#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="${ROOT_DIR:-$(pwd)}"
PID_FILE="${PID_FILE:-$ROOT_DIR/Analytics/meta-ads/control-plane.pid}"

if [[ ! -f "$PID_FILE" ]]; then
  echo "PID file not found: $PID_FILE"
  exit 0
fi

pid="$(cat "$PID_FILE" 2>/dev/null || true)"
if [[ -z "$pid" ]]; then
  echo "Empty PID file: $PID_FILE"
  rm -f "$PID_FILE"
  exit 0
fi

if kill -0 "$pid" 2>/dev/null; then
  echo "Stopping control plane (pid=$pid)"
  kill "$pid"
  sleep 1
fi

if kill -0 "$pid" 2>/dev/null; then
  echo "Force stopping control plane (pid=$pid)"
  kill -9 "$pid"
fi

rm -f "$PID_FILE"
echo "Stopped."
