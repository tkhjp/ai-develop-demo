import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readHookInput, writeDecision, writeNoop, debugLog } from "./lib/hook-io.ts";

export type UserPromptInput = {
  timestamp?: number;
  cwd?: string;
  prompt: string;
};

const STATE_DIR = ".agent-state";
const MARKER_FILE = "plan-approved";

const IMPLEMENT_RE = /(実装して|implement|書いて|作って|修正して|fix\s+it|build\s+it)/i;
const APPROVE_RE = /(^|\s|[。、,.])(plan\s+approved|計画承認|計画\s*ok|plan\s*ok)(\b|[。、,.\s]|$)/i;

export type PromptDecision =
  | { kind: "allow" }
  | { kind: "deny"; reason: string }
  | { kind: "approve" };

export function classifyPrompt(prompt: string, markerPresent: boolean): PromptDecision {
  const trimmed = prompt.trim();
  if (APPROVE_RE.test(trimmed)) return { kind: "approve" };
  if (IMPLEMENT_RE.test(trimmed) && !markerPresent) {
    return {
      kind: "deny",
      reason: "実装前に計画承認が必要です。'plan approved' または '計画承認' の発話で有効化されます。",
    };
  }
  return { kind: "allow" };
}

async function main() {
  const input = await readHookInput<UserPromptInput>();
  const cwd = process.cwd();
  const stateDir = join(cwd, STATE_DIR);
  const markerPath = join(stateDir, MARKER_FILE);

  if (!existsSync(stateDir)) mkdirSync(stateDir, { recursive: true });
  const markerPresent = existsSync(markerPath);

  debugLog(`user-prompt: markerPresent=${markerPresent}`);
  const decision = classifyPrompt(input.prompt, markerPresent);

  if (decision.kind === "approve") {
    writeFileSync(markerPath, new Date().toISOString());
    writeDecision("allow", "計画が承認されました。実装に進めます。");
    return;
  }
  if (decision.kind === "deny") {
    writeDecision("deny", decision.reason);
    return;
  }
  writeNoop();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    process.stderr.write(String(err));
    process.exit(1);
  });
}
