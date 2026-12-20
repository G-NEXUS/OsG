#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

test -x "$ROOT_DIR/iso/build-iso.sh"
test -f "$ROOT_DIR/iso/README.md"
test -f "$ROOT_DIR/index.html"

bash -n "$ROOT_DIR/iso/build-iso.sh"

echo "G-Nexus ISO configuration files look valid."
if command -v lb >/dev/null 2>&1; then
  echo "live-build: available"
else
  echo "live-build: not installed (required to produce the ISO)"
fi
