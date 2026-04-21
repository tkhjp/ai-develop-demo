/** MOCK — PoC 用のテストです。 */
import { describe, expect, it } from "vitest";
import { buildTaskPrompt, buildPrComment } from "../../src/copilot/prompt-adapter.ts";

describe("buildTaskPrompt", () => {
  it("includes spec path and plan-required line when not approved", () => {
    const p = buildTaskPrompt({
      specPath: "specs/example-feature.md",
      implementationScope: ["src/routes/items.ts", "tests/unit/routes-items.test.ts"],
    });
    expect(p).toContain("/task specs/example-feature.md");
    expect(p).toContain("計画が未承認");
    expect(p).toContain("src/routes/items.ts");
  });

  it("includes approved line when planApproved", () => {
    const p = buildTaskPrompt({
      specPath: "specs/x.md",
      planApproved: true,
      implementationScope: ["src/x.ts"],
    });
    expect(p).toContain("計画は承認済み");
  });

  it("includes extraChecks when provided", () => {
    const p = buildTaskPrompt({
      specPath: "specs/x.md",
      implementationScope: ["src/x.ts"],
      extraChecks: ["secure-change-review を走らせる"],
    });
    expect(p).toContain("secure-change-review");
  });
});

describe("buildPrComment", () => {
  it("prefixes with @copilot", () => {
    expect(buildPrComment("tighten validation")).toBe("@copilot tighten validation");
  });
});
