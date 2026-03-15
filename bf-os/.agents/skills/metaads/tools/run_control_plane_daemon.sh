#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../../../../.." && pwd)"

cd "$ROOT_DIR"

export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
export UV_CACHE_DIR="${UV_CACHE_DIR:-$ROOT_DIR/.aiox/uv-cache}"
mkdir -p "$UV_CACHE_DIR"

if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$ROOT_DIR/.env"
  set +a
fi

export CONTROL_PLANE_REQUIRE_AUTH="${CONTROL_PLANE_REQUIRE_AUTH:-false}"
export CONTROL_PLANE_ALLOW_ANON_LOCAL_OPERATOR="${CONTROL_PLANE_ALLOW_ANON_LOCAL_OPERATOR:-true}"
export CONTROL_PLANE_ALLOW_ANON_CHAT="${CONTROL_PLANE_ALLOW_ANON_CHAT:-true}"
export CONTROL_PLANE_CHAT_DEFAULT_PROVIDER="${CONTROL_PLANE_CHAT_DEFAULT_PROVIDER:-codex}"

CHAT_BRIDGE_SCRIPT="$ROOT_DIR/BF-OS/.agents/skills/metaads/tools/chat_bridge_local.sh"
export CONTROL_PLANE_CHAT_BRIDGE_CODEX_CMD="${CONTROL_PLANE_CHAT_BRIDGE_CODEX_CMD:-\"$CHAT_BRIDGE_SCRIPT\" codex}"
export CONTROL_PLANE_CHAT_BRIDGE_CLAUDE_CMD="${CONTROL_PLANE_CHAT_BRIDGE_CLAUDE_CMD:-\"$CHAT_BRIDGE_SCRIPT\" claude}"

HOST="${HOST:-0.0.0.0}"
PORT="${PORT:-8787}"

exec uv run "$ROOT_DIR/BF-OS/.agents/skills/metaads/tools/ControlPlaneApi.py" --host "$HOST" --port "$PORT"
