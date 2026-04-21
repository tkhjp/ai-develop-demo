#!/usr/bin/env bash
# MOCK: PoC 用のヘルパ。実運用では使用しないでください。
set -euo pipefail

cd "$(dirname "$0")/.."

run() {
  local hook="$1"
  local fixture="$2"
  echo "--- hook=$hook fixture=$fixture ---"
  cat "$fixture" | npx -y tsx "scripts/$hook"
  echo
}

rm -rf .agent-state
mkdir -p .agent-state

echo "== preToolUse =="
run hook-pre-tool-use.ts tests/fixtures/pre-tool-use.input.json
run hook-pre-tool-use.ts tests/fixtures/pre-tool-use.protected.input.json
run hook-pre-tool-use.ts tests/fixtures/pre-tool-use.force-push.input.json
run hook-pre-tool-use.ts tests/fixtures/pre-tool-use.sensitive-read.input.json

echo "== userPromptSubmitted =="
run hook-user-prompt.ts tests/fixtures/user-prompt.implement-before-plan.input.json
run hook-user-prompt.ts tests/fixtures/user-prompt.plan-approved.input.json

echo "== postToolUse =="
run hook-post-tool-use.ts tests/fixtures/post-tool-use.input.json
run hook-post-tool-use.ts tests/fixtures/post-tool-use.sensitive-path.input.json

echo "== sessionStart =="
echo '{"timestamp":1,"cwd":".","source":"new"}' | npx -y tsx scripts/hook-session-start.ts
echo

echo "== sessionEnd =="
echo '{"timestamp":1,"cwd":".","sessionSummary":"dry-run test"}' | npx -y tsx scripts/hook-session-end.ts
echo

echo "hooks dry-run complete."
