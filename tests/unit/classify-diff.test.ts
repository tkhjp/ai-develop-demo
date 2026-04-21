import { describe, expect, it } from "vitest";
import { evaluateCommand, evaluatePaths } from "../../src/policy/engine.ts";
import type { PolicyRedlines } from "../../src/policy/types.ts";

const redlines: PolicyRedlines = {
  version: 1,
  protected_paths: [".github/workflows/**", "policy/**"],
  dangerous_commands: [
    { pattern: "git\\s+push\\s+.*--force", reason: "force push blocked" },
    { pattern: "rm\\s+-rf\\s+/", reason: "root rm blocked" },
  ],
  sensitive_reads: [".env", "**/*.pem"],
};

describe("evaluateCommand", () => {
  it("denies git push --force", () => {
    const r = evaluateCommand("git push origin HEAD --force", redlines);
    expect(r).toEqual({ blocked: true, reason: "force push blocked" });
  });

  it("allows npm test", () => {
    const r = evaluateCommand("npm test", redlines);
    expect(r).toEqual({ blocked: false });
  });

  it("denies rm -rf /", () => {
    const r = evaluateCommand("rm -rf / ", redlines);
    expect(r.blocked).toBe(true);
  });
});

describe("evaluatePaths", () => {
  it("denies protected path edit", () => {
    const r = evaluatePaths([".github/workflows/ci.yml"], redlines);
    expect(r.blocked).toBe(true);
  });

  it("allows src path", () => {
    const r = evaluatePaths(["src/routes/items.ts"], redlines);
    expect(r).toEqual({ blocked: false });
  });

  it("denies when any path matches", () => {
    const r = evaluatePaths(["src/ok.ts", "policy/redlines.yaml"], redlines);
    expect(r.blocked).toBe(true);
  });
});

import { classifyPaths } from "../../scripts/lib/change-classifier.ts";
import type { ChangeClasses } from "../../src/policy/types.ts";

const classes: ChangeClasses = {
  version: 1,
  classes: [
    { name: "normal", paths: ["src/**", "tests/**"] },
    { name: "sensitive", paths: ["specs/**", ".github/instructions/**"] },
    { name: "approval-required", paths: [".github/workflows/**", "policy/**"] },
  ],
};

describe("classifyPaths", () => {
  it("returns highest severity class among paths", () => {
    const c = classifyPaths(
      ["src/app.ts", ".github/workflows/ci.yml"],
      classes,
    );
    expect(c).toBe("approval-required");
  });

  it("returns sensitive for specs only", () => {
    const c = classifyPaths(["specs/feature.md"], classes);
    expect(c).toBe("sensitive");
  });

  it("returns normal when only src", () => {
    const c = classifyPaths(["src/routes/items.ts"], classes);
    expect(c).toBe("normal");
  });

  it("returns normal for unknown paths (default)", () => {
    const c = classifyPaths(["random.txt"], classes);
    expect(c).toBe("normal");
  });
});
