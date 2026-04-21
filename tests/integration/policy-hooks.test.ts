import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { spawn } from "node:child_process";
import { readFileSync, rmSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(__dirname, "../..");
const STATE_DIR = join(ROOT, ".agent-state");

async function runHook(
  scriptRelPath: string,
  inputJson: string,
): Promise<{ stdout: string; stderr: string; code: number | null }> {
  return new Promise((resolvePromise, reject) => {
    const proc = spawn("npx", ["-y", "tsx", scriptRelPath], {
      cwd: ROOT,
      env: { ...process.env, DEBUG_HOOKS: "0" },
    });
    let out = "";
    let err = "";
    proc.stdout.on("data", (d) => (out += d.toString()));
    proc.stderr.on("data", (d) => (err += d.toString()));
    proc.on("close", (code) => resolvePromise({ stdout: out, stderr: err, code }));
    proc.on("error", reject);
    proc.stdin.write(inputJson);
    proc.stdin.end();
  });
}

function loadFixture(name: string): string {
  return readFileSync(join(ROOT, "tests/fixtures", name), "utf8");
}

beforeEach(() => {
  if (existsSync(STATE_DIR)) rmSync(STATE_DIR, { recursive: true, force: true });
  mkdirSync(STATE_DIR, { recursive: true });
});

afterEach(() => {
  if (existsSync(STATE_DIR)) rmSync(STATE_DIR, { recursive: true, force: true });
});

describe("preToolUse hook", () => {
  it("allows normal src edit", async () => {
    const r = await runHook("scripts/hook-pre-tool-use.ts", loadFixture("pre-tool-use.input.json"));
    expect(r.code).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual({});
  });

  it("denies protected path edit", async () => {
    const r = await runHook("scripts/hook-pre-tool-use.ts", loadFixture("pre-tool-use.protected.input.json"));
    expect(r.code).toBe(0);
    const out = JSON.parse(r.stdout);
    expect(out.permissionDecision).toBe("deny");
    expect(out.permissionDecisionReason).toMatch(/保護パス/);
  });

  it("denies force push", async () => {
    const r = await runHook("scripts/hook-pre-tool-use.ts", loadFixture("pre-tool-use.force-push.input.json"));
    const out = JSON.parse(r.stdout);
    expect(out.permissionDecision).toBe("deny");
    expect(out.permissionDecisionReason).toMatch(/強制/);
  });

  it("denies .env read", async () => {
    const r = await runHook("scripts/hook-pre-tool-use.ts", loadFixture("pre-tool-use.sensitive-read.input.json"));
    const out = JSON.parse(r.stdout);
    expect(out.permissionDecision).toBe("deny");
  });
});

describe("userPromptSubmitted hook", () => {
  it("denies implement before plan", async () => {
    const r = await runHook("scripts/hook-user-prompt.ts", loadFixture("user-prompt.implement-before-plan.input.json"));
    const out = JSON.parse(r.stdout);
    expect(out.permissionDecision).toBe("deny");
  });

  it("approves on plan approved and writes marker", async () => {
    const r = await runHook("scripts/hook-user-prompt.ts", loadFixture("user-prompt.plan-approved.input.json"));
    const out = JSON.parse(r.stdout);
    expect(out.permissionDecision).toBe("allow");
    expect(existsSync(join(STATE_DIR, "plan-approved"))).toBe(true);
  });

  it("approves on combined 'plan approved. <implement>' prompt (C-1 regression)", async () => {
    const r = await runHook("scripts/hook-user-prompt.ts", loadFixture("user-prompt.combined-approve-implement.input.json"));
    const out = JSON.parse(r.stdout);
    expect(out.permissionDecision).toBe("allow");
    expect(existsSync(join(STATE_DIR, "plan-approved"))).toBe(true);
  });
});

describe("postToolUse hook", () => {
  it("classifies normal src edit", async () => {
    const r = await runHook("scripts/hook-post-tool-use.ts", loadFixture("post-tool-use.input.json"));
    const out = JSON.parse(r.stdout);
    expect(out.systemMessage).toMatch(/normal/);
  });

  it("classifies sensitive instruction edit", async () => {
    const r = await runHook("scripts/hook-post-tool-use.ts", loadFixture("post-tool-use.sensitive-path.input.json"));
    const out = JSON.parse(r.stdout);
    expect(out.systemMessage).toMatch(/sensitive/);
  });
});

describe("sessionStart hook", () => {
  it("emits banner with protected paths", async () => {
    const r = await runHook(
      "scripts/hook-session-start.ts",
      JSON.stringify({ timestamp: 1, cwd: ".", source: "new" }),
    );
    const out = JSON.parse(r.stdout);
    expect(out.systemMessage).toMatch(/保護パス/);
  });
});

describe("sessionEnd hook", () => {
  it("writes handoff and returns noop", async () => {
    const r = await runHook(
      "scripts/hook-session-end.ts",
      JSON.stringify({ timestamp: 1, cwd: ".", sessionSummary: "test" }),
    );
    expect(JSON.parse(r.stdout)).toEqual({});
    expect(existsSync(join(STATE_DIR, "handoff.md"))).toBe(true);
  });
});
