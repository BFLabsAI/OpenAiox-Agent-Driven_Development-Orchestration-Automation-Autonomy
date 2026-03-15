#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="${ROOT_DIR:-$(pwd)}"
ACCOUNT_ID="${ACCOUNT_ID:-${META_ADS_ACCOUNT_ID:-}}"
TPL_DIR="$ROOT_DIR/BF-OS/.agents/skills/metaads/tools/launchd"
OUT_DIR="${OUT_DIR:-$HOME/Library/LaunchAgents}"

if [[ -z "$ACCOUNT_ID" ]]; then
  echo "ACCOUNT_ID (or META_ADS_ACCOUNT_ID) is required."
  exit 1
fi

mkdir -p "$OUT_DIR"

render() {
  local src="$1"
  local dst="$2"
  sed \
    -e "s#__ROOT__#$ROOT_DIR#g" \
    -e "s#__ACCOUNT_ID__#$ACCOUNT_ID#g" \
    "$src" > "$dst"
}

render "$TPL_DIR/com.bfos.metaads.controlplane.plist.template" "$OUT_DIR/com.bfos.metaads.controlplane.plist"
render "$TPL_DIR/com.bfos.metaads.report.daily.plist.template" "$OUT_DIR/com.bfos.metaads.report.daily.plist"
render "$TPL_DIR/com.bfos.metaads.report.weekly.plist.template" "$OUT_DIR/com.bfos.metaads.report.weekly.plist"

echo "Plists rendered to: $OUT_DIR"
echo "Load them with:"
echo "  launchctl unload ~/Library/LaunchAgents/com.bfos.metaads.controlplane.plist 2>/dev/null || true"
echo "  launchctl unload ~/Library/LaunchAgents/com.bfos.metaads.report.daily.plist 2>/dev/null || true"
echo "  launchctl unload ~/Library/LaunchAgents/com.bfos.metaads.report.weekly.plist 2>/dev/null || true"
echo "  launchctl load ~/Library/LaunchAgents/com.bfos.metaads.controlplane.plist"
echo "  launchctl load ~/Library/LaunchAgents/com.bfos.metaads.report.daily.plist"
echo "  launchctl load ~/Library/LaunchAgents/com.bfos.metaads.report.weekly.plist"
