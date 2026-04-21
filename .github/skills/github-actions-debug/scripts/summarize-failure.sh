#!/usr/bin/env bash
# MOCK: このスクリプトは PoC 用のヘルパです。実運用では各 CI プラットフォームに合わせて調整してください。
set -euo pipefail

log="${1:-}"
if [[ -z "$log" || ! -f "$log" ]]; then
  echo "usage: summarize-failure.sh <path-to-log>" >&2
  exit 2
fi

echo "== errors =="
grep -E "^##\[error\]|Process completed with exit code [1-9]" "$log" || echo "(no matches)"

echo
echo "== failed step boundaries =="
grep -nE "^##\[group\]" "$log" | head -20 || echo "(no groups)"

echo
echo "== last 20 lines =="
tail -n 20 "$log"
