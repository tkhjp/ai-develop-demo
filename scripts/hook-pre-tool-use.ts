import { loadPolicy } from "./lib/policy-loader.ts";
import { readHookInput, writeDecision, writeNoop, debugLog } from "./lib/hook-io.ts";
import {
  evaluateCommand,
  evaluatePathsFromToolArgs,
  evaluateSensitiveReads,
} from "../src/policy/engine.ts";
import type { PolicyRedlines } from "../src/policy/types.ts";

export type PreToolUseInput = {
  timestamp?: number;
  cwd?: string;
  toolName: string;
  toolArgs: string;
};

export type HookOutput =
  | Record<string, never>
  | { permissionDecision: "allow" | "deny" | "ask"; permissionDecisionReason: string };

export function decide(
  input: PreToolUseInput,
  redlines: PolicyRedlines,
): HookOutput {
  if (input.toolName === "bash") {
    let command = "";
    try {
      command = (JSON.parse(input.toolArgs) as { command?: string }).command ?? "";
    } catch {
      return {};
    }
    const r = evaluateCommand(command, redlines);
    if (r.blocked) {
      return { permissionDecision: "deny", permissionDecisionReason: r.reason };
    }
    return {};
  }

  if (input.toolName === "edit" || input.toolName === "create") {
    const r = evaluatePathsFromToolArgs(input.toolArgs, redlines);
    if (r.blocked) {
      return { permissionDecision: "deny", permissionDecisionReason: r.reason };
    }
    return {};
  }

  if (input.toolName === "read") {
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(input.toolArgs);
    } catch {
      return {};
    }
    const target = (parsed.path ?? parsed.target_file ?? parsed.file) as string | undefined;
    if (typeof target !== "string") return {};
    const r = evaluateSensitiveReads([target], redlines);
    if (r.blocked) {
      return { permissionDecision: "deny", permissionDecisionReason: r.reason };
    }
    return {};
  }

  return {};
}

async function main() {
  const input = await readHookInput<PreToolUseInput>();
  const policy = loadPolicy(process.cwd());
  debugLog(`pre-tool-use: ${input.toolName}`);
  const out = decide(input, policy.redlines);
  if ("permissionDecision" in out) {
    writeDecision(out.permissionDecision, out.permissionDecisionReason);
  } else {
    writeNoop();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    process.stderr.write(String(err));
    process.exit(1);
  });
}
