import { describe, expect, it } from "vitest";
import { decide } from "../../scripts/hook-pre-tool-use.ts";
import type { PolicyRedlines } from "../../src/policy/types.ts";

const redlines: PolicyRedlines = {
  version: 1,
  protected_paths: [".github/workflows/**", "policy/**", "CODEOWNERS"],
  dangerous_commands: [
    { pattern: "git\\s+push\\s+.*--force", reason: "force push blocked" },
    { pattern: "rm\\s+-rf\\s+/", reason: "root rm blocked" },
  ],
  sensitive_reads: [".env", "**/*.pem"],
};

describe("pre-tool-use decide", () => {
  it("denies bash force push", () => {
    const r = decide(
      { toolName: "bash", toolArgs: JSON.stringify({ command: "git push origin --force" }) },
      redlines,
    );
    expect(r).toEqual({ permissionDecision: "deny", permissionDecisionReason: "force push blocked" });
  });

  it("denies edit on protected path", () => {
    const r = decide(
      { toolName: "edit", toolArgs: JSON.stringify({ path: ".github/workflows/ci.yml" }) },
      redlines,
    );
    expect(r.permissionDecision).toBe("deny");
  });

  it("denies create on protected path", () => {
    const r = decide(
      { toolName: "create", toolArgs: JSON.stringify({ path: "policy/new.yaml" }) },
      redlines,
    );
    expect(r.permissionDecision).toBe("deny");
  });

  it("denies read on .env", () => {
    const r = decide(
      { toolName: "read", toolArgs: JSON.stringify({ path: ".env" }) },
      redlines,
    );
    expect(r.permissionDecision).toBe("deny");
  });

  it("noops on normal edit", () => {
    const r = decide(
      { toolName: "edit", toolArgs: JSON.stringify({ path: "src/routes/items.ts" }) },
      redlines,
    );
    expect(r).toEqual({});
  });

  it("noops on npm test", () => {
    const r = decide(
      { toolName: "bash", toolArgs: JSON.stringify({ command: "npm test" }) },
      redlines,
    );
    expect(r).toEqual({});
  });
});

import { classifyPrompt } from "../../scripts/hook-user-prompt.ts";

describe("classifyPrompt", () => {
  it("approves on plan approved", () => {
    expect(classifyPrompt("plan approved", false).kind).toBe("approve");
  });

  it("approves on 計画承認", () => {
    expect(classifyPrompt("計画承認", false).kind).toBe("approve");
  });

  it("denies implement without marker", () => {
    expect(classifyPrompt("実装してください", false).kind).toBe("deny");
  });

  it("allows implement when marker present", () => {
    expect(classifyPrompt("実装してください", true).kind).toBe("allow");
  });

  it("allows plain question", () => {
    expect(classifyPrompt("How is the weather?", false).kind).toBe("allow");
  });
});

describe("classifyPrompt — combined approve+implement prompt (C-1 regression)", () => {
  it("approves on 'plan approved. <implement request>' combined prompt", () => {
    const r = classifyPrompt("plan approved. safe-implementer で src/routes/items.ts を実装してください。", false);
    expect(r.kind).toBe("approve");
  });

  it("approves on '計画承認。実装してください' combined prompt", () => {
    const r = classifyPrompt("計画承認。src/routes/items.ts を実装してください", false);
    expect(r.kind).toBe("approve");
  });

  it("approves on 'plan ok — implement X' combined prompt", () => {
    const r = classifyPrompt("plan ok - implement POST /items", false);
    expect(r.kind).toBe("approve");
  });

  it("still approves on standalone 'plan approved'", () => {
    expect(classifyPrompt("plan approved", false).kind).toBe("approve");
  });

  it("still denies implement without any approval phrase", () => {
    expect(classifyPrompt("すぐに実装してください", false).kind).toBe("deny");
  });
});
