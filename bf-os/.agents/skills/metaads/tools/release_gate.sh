#!/usr/bin/env bash
set -euo pipefail

export PATH="${PATH:-}:$HOME/.local/bin"

ROOT_DIR="${ROOT_DIR:-$(pwd)}"
cd "$ROOT_DIR"

if [[ ! -f ".env" ]]; then
  echo ".env not found in $ROOT_DIR"
  exit 1
fi

set -a
source .env
set +a

export CONTROL_PLANE_REQUIRE_AUTH="${CONTROL_PLANE_REQUIRE_AUTH:-true}"
export CONTROL_PLANE_ADMIN_KEY="${CONTROL_PLANE_ADMIN_KEY:-${CONTROL_PLANE_API_KEY:-}}"
export CONTROL_PLANE_OPERATOR_KEY="${CONTROL_PLANE_OPERATOR_KEY:-apms-operator-local-test-key}"

if [[ -z "${CONTROL_PLANE_ADMIN_KEY:-}" ]]; then
  echo "CONTROL_PLANE_ADMIN_KEY not set; using temporary local gate key."
  export CONTROL_PLANE_ADMIN_KEY="apms-admin-local-test-key"
fi

echo "[gate] Shell syntax checks..."
bash -n BF-OS/.agents/skills/metaads/tools/qa_release_smoke.sh
bash -n BF-OS/.agents/skills/metaads/tools/start_control_plane.sh
bash -n BF-OS/.agents/skills/metaads/tools/stop_control_plane.sh
bash -n BF-OS/.agents/skills/metaads/tools/control_plane_healthcheck.sh
bash -n BF-OS/.agents/skills/metaads/tools/db_backup.sh
bash -n BF-OS/.agents/skills/metaads/tools/db_restore.sh
bash -n BF-OS/.agents/skills/metaads/tools/db_integrity_check.sh

echo "[gate] Python compile checks..."
uv run python -m py_compile \
  BF-OS/.agents/skills/metaads/tools/Publish.py \
  BF-OS/.agents/skills/metaads/tools/ControlPlaneApi.py \
  BF-OS/.agents/skills/metaads/tools/ReportAutomation.py

echo "[gate] End-to-end smoke checks..."
./BF-OS/.agents/skills/metaads/tools/qa_release_smoke.sh

echo "[gate] DB integrity check..."
./BF-OS/.agents/skills/metaads/tools/db_integrity_check.sh

echo "PASS: release gate checks succeeded."
