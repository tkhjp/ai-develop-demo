import { existsSync, readFileSync, writeFileSync, unlinkSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { readHookInput, writeNoop, debugLog } from "./lib/hook-io.ts";

export type SessionEndInput = {
  timestamp?: number;
  cwd?: string;
  sessionSummary?: string;
  tokensUsed?: number;
  costUsd?: number;
};

const STATE_DIR = ".agent-state";
const AUDIT_LOG = "audit.log";
const MARKER_FILE = "plan-approved";
const HANDOFF_FILE = "handoff.md";

export function buildHandoff(audit: string, summary: string | undefined, tokens?: number): string {
  const files = new Map<string, string>();
  for (const line of audit.split("\n")) {
    const [ts, tool, path, cls] = line.split("\t");
    if (path) files.set(path, `${cls} (${tool})`);
  }

  const lines: string[] = [];
  lines.push("# Handoff");
  lines.push(`- generated: ${new Date().toISOString()}`);
  if (tokens) lines.push(`- tokens_used: ${tokens}`);
  if (summary) {
    lines.push("## Summary");
    lines.push(summary);
  }
  lines.push("## Changed files");
  if (files.size === 0) {
    lines.push("- (none)");
  } else {
    for (const [path, info] of files) {
      lines.push(`- ${path} — ${info}`);
    }
  }
  lines.push("## Next steps");
  lines.push("- 次セッションで計画承認から再開する場合は '計画承認' を発話する。");
  return lines.join("\n");
}

async function main() {
  const input = await readHookInput<SessionEndInput>();
  const cwd = process.cwd();
  const stateDir = join(cwd, STATE_DIR);
  if (!existsSync(stateDir)) mkdirSync(stateDir, { recursive: true });

  const auditPath = join(stateDir, AUDIT_LOG);
  const audit = existsSync(auditPath) ? readFileSync(auditPath, "utf8") : "";

  const handoff = buildHandoff(audit, input.sessionSummary, input.tokensUsed);
  writeFileSync(join(stateDir, HANDOFF_FILE), handoff);

  const markerPath = join(stateDir, MARKER_FILE);
  if (existsSync(markerPath)) unlinkSync(markerPath);

  debugLog("session-end: handoff written, marker cleared");
  writeNoop();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    process.stderr.write(String(err));
    process.exit(1);
  });
}
