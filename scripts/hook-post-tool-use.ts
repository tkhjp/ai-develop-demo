import { appendFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { loadPolicy } from "./lib/policy-loader.ts";
import { readHookInput, writeBanner, writeNoop, debugLog } from "./lib/hook-io.ts";
import { classifyPath } from "./lib/change-classifier.ts";
import type { ChangeClassName } from "../src/policy/types.ts";

export type PostToolUseInput = {
  timestamp?: number;
  cwd?: string;
  toolName: string;
  toolArgs: string;
  toolResult?: {
    resultType: "success" | "failure" | "denied";
    textResultForLlm?: string;
  };
};

const STATE_DIR = ".agent-state";
const AUDIT_LOG = "audit.log";

function extractPath(toolArgs: string): string | null {
  try {
    const parsed = JSON.parse(toolArgs) as Record<string, unknown>;
    const v = parsed.path ?? parsed.target_file ?? parsed.file;
    return typeof v === "string" ? v : null;
  } catch {
    return null;
  }
}

export function buildBanner(cls: ChangeClassName, path: string): string {
  if (cls === "approval-required") {
    return `変更クラス: approval-required (${path})。code owner 2 名の承認と ci + policy-check の通過が必要です。`;
  }
  if (cls === "sensitive") {
    return `変更クラス: sensitive (${path})。code owner の承認が必要です。`;
  }
  return `変更クラス: normal (${path})。`;
}

async function main() {
  const input = await readHookInput<PostToolUseInput>();
  const cwd = process.cwd();
  const policy = loadPolicy(cwd);

  if (input.toolName !== "edit" && input.toolName !== "create") {
    writeNoop();
    return;
  }

  const path = extractPath(input.toolArgs);
  if (!path) {
    writeNoop();
    return;
  }

  const cls = classifyPath(path, policy.changeClasses);
  const stateDir = join(cwd, STATE_DIR);
  if (!existsSync(stateDir)) mkdirSync(stateDir, { recursive: true });
  appendFileSync(
    join(stateDir, AUDIT_LOG),
    `${new Date().toISOString()}\t${input.toolName}\t${path}\t${cls}\n`,
  );

  debugLog(`post-tool-use: ${input.toolName} ${path} -> ${cls}`);
  writeBanner(buildBanner(cls, path));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    process.stderr.write(String(err));
    process.exit(1);
  });
}
