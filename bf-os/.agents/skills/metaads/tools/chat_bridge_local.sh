#!/usr/bin/env bash
set -euo pipefail

PROVIDER="${1:-codex}"
PROMPT="$(cat)"

if [[ -z "${PROMPT// }" ]]; then
  echo "No prompt provided." >&2
  exit 2
fi

case "$PROVIDER" in
  codex)
    if command -v codex >/dev/null 2>&1; then
      # Non-interactive Codex run: prompt via stdin, emit final assistant output.
      if ! printf "%s" "$PROMPT" | codex exec - --skip-git-repo-check; then
        echo "Codex CLI failed. Verify codex login/config or set CONTROL_PLANE_CHAT_BRIDGE_CODEX_CMD."
      fi
      exit 0
    fi
    echo "Codex CLI not found. Install codex or set CONTROL_PLANE_CHAT_BRIDGE_CODEX_CMD."
    exit 0
    ;;
  claude)
    if command -v claude >/dev/null 2>&1; then
      # Non-interactive Claude run.
      if ! printf "%s" "$PROMPT" | claude -p; then
        echo "Claude CLI failed. Verify claude login/config or set CONTROL_PLANE_CHAT_BRIDGE_CLAUDE_CMD."
      fi
      exit 0
    fi
    echo "Claude CLI not found. Install claude or set CONTROL_PLANE_CHAT_BRIDGE_CLAUDE_CMD."
    exit 0
    ;;
  *)
    echo "Unsupported provider: $PROVIDER (use codex|claude)" >&2
    exit 2
    ;;
esac
