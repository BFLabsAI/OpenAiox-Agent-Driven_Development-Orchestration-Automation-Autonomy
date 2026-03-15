#!/usr/bin/env bash
set -euo pipefail

SQUAD_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "[DG Squad] Weekly cycle bootstrap"
echo "- squad: $SQUAD_DIR"
echo "- run order: strategy -> acquisition -> lifecycle -> authority -> operations -> intelligence"
echo "- commands: @dg-cmo *run-demand-generation-cycle"
