import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadPolicy } from "./lib/policy-loader.ts";
import { readHookInput, writeBanner, debugLog } from "./lib/hook-io.ts";

export type SessionStartInput = {
  timestamp?: number;
  cwd?: string;
  source?: "new" | "resume" | "startup";
  initialPrompt?: string;
};

export function buildBanner(
  protectedPaths: string[],
  dangerous: { pattern: string; reason: string }[],
  sensitive: string[],
  handoff: string | null,
): string {
  const lines: string[] = [];
  lines.push("[PoC ガバナンスリマインダ]");
  lines.push(`保護パス: ${protectedPaths.slice(0, 5).join(", ")}${protectedPaths.length > 5 ? ", ..." : ""}`);
  lines.push(
    `危険コマンド: ${dangerous.map((d) => d.pattern).slice(0, 3).join(" | ")} は deny されます。`,
  );
  lines.push(`sensitive read: ${sensitive.join(", ")} は deny されます。`);
  if (handoff) {
    lines.push("前回 handoff:");
    lines.push(handoff.trim().slice(0, 500));
  }
  return lines.join("\n");
}

async function main() {
  await readHookInput<SessionStartInput>();
  const cwd = process.cwd();
  const policy = loadPolicy(cwd);

  const handoffPath = join(cwd, ".agent-state", "handoff.md");
  const handoff = existsSync(handoffPath) ? readFileSync(handoffPath, "utf8") : null;

  debugLog(`session-start: handoff=${handoff ? "present" : "absent"}`);
  writeBanner(
    buildBanner(
      policy.redlines.protected_paths,
      policy.redlines.dangerous_commands,
      policy.redlines.sensitive_reads,
      handoff,
    ),
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    process.stderr.write(String(err));
    process.exit(1);
  });
}
