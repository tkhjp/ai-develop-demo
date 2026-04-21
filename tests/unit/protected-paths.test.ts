import { describe, expect, it } from "vitest";
import { evaluatePaths, evaluateSensitiveReads, evaluatePathsFromToolArgs } from "../../src/policy/engine.ts";
import type { PolicyRedlines } from "../../src/policy/types.ts";

const redlines: PolicyRedlines = {
  version: 1,
  protected_paths: [".github/**", "policy/**"],
  dangerous_commands: [],
  sensitive_reads: [".env", "**/*.pem"],
};

describe("evaluateSensitiveReads", () => {
  it("denies .env", () => {
    const r = evaluateSensitiveReads([".env"], redlines);
    expect(r.blocked).toBe(true);
  });

  it("denies nested .pem", () => {
    const r = evaluateSensitiveReads(["secrets/prod.pem"], redlines);
    expect(r.blocked).toBe(true);
  });

  it("allows package.json", () => {
    const r = evaluateSensitiveReads(["package.json"], redlines);
    expect(r.blocked).toBe(false);
  });
});

describe("evaluatePathsFromToolArgs", () => {
  it("parses path field from JSON string", () => {
    const args = JSON.stringify({ path: ".github/workflows/ci.yml" });
    const r = evaluatePathsFromToolArgs(args, redlines);
    expect(r.blocked).toBe(true);
  });

  it("returns not blocked on malformed JSON", () => {
    const r = evaluatePathsFromToolArgs("{not json", redlines);
    expect(r.blocked).toBe(false);
  });

  it("falls back to target_file key", () => {
    const args = JSON.stringify({ target_file: "policy/redlines.yaml" });
    const r = evaluatePathsFromToolArgs(args, redlines);
    expect(r.blocked).toBe(true);
  });
});
