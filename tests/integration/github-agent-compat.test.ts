/** MOCK — PoC 用の Copilot 互換シェイプテストです。 */
import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { parse as parseYaml } from "yaml";
import { buildTaskPrompt, buildPrComment } from "../../src/copilot/prompt-adapter.ts";
import { discoverSkills } from "../../src/copilot/skill-discovery.ts";

const ROOT = resolve(__dirname, "../..");

describe("Copilot repo shape compatibility", () => {
  it("policy-hooks.json has 5 events registered", () => {
    const path = resolve(ROOT, ".github/hooks/policy-hooks.json");
    const data = JSON.parse(readFileSync(path, "utf8"));
    expect(Object.keys(data.hooks).sort()).toEqual([
      "postToolUse",
      "preToolUse",
      "sessionEnd",
      "sessionStart",
      "userPromptSubmitted",
    ]);
  });

  it("all 3 skills have SKILL.md with front-matter", () => {
    const skills = discoverSkills(ROOT).map((s) => s.name).sort();
    expect(skills).toEqual([
      "github-actions-debug",
      "secure-change-review",
      "spec-driven-implementation",
    ]);
    for (const s of discoverSkills(ROOT)) {
      const body = readFileSync(s.path, "utf8");
      expect(body).toMatch(/^---\n/);
      expect(body).toMatch(/\nname:\s+/);
      expect(body).toMatch(/\ndescription:\s+/);
    }
  });

  it("both agents have front-matter with name and tools", () => {
    for (const agent of ["planner.md", "safe-implementer.md"]) {
      const body = readFileSync(resolve(ROOT, ".github/agents", agent), "utf8");
      expect(body).toMatch(/^---\n/);
      expect(body).toMatch(/\nname:\s+/);
      expect(body).toMatch(/\ntools:\s+\[/);
    }
  });

  it("path-scoped instructions have applyTo front-matter", () => {
    for (const file of [
      "backend.instructions.md",
      "security.instructions.md",
      "docs.instructions.md",
    ]) {
      const body = readFileSync(resolve(ROOT, ".github/instructions", file), "utf8");
      expect(body).toMatch(/applyTo:\s*"/);
    }
  });

  it("buildTaskPrompt produces a plan-gated prompt", () => {
    const p = buildTaskPrompt({
      specPath: "specs/example-feature.md",
      implementationScope: ["src/routes/items.ts"],
    });
    expect(p).toContain("/task specs/example-feature.md");
    expect(p).toMatch(/計画が未承認/);
  });

  it("buildPrComment starts with @copilot", () => {
    expect(buildPrComment("tighten validation").startsWith("@copilot ")).toBe(true);
  });

  it("CODEOWNERS covers protected directories", () => {
    const body = readFileSync(resolve(ROOT, ".github/CODEOWNERS"), "utf8");
    for (const pattern of [".github/", "policy/", "infra/prod/"]) {
      expect(body).toContain(pattern);
    }
  });

  it("deploy.yml is marked MOCK", () => {
    const body = readFileSync(resolve(ROOT, ".github/workflows/deploy.yml"), "utf8");
    expect(body).toMatch(/MOCK/);
    expect(body).toMatch(/実際のデプロイは行いません/);
  });

  it("policy YAMLs parse and have version 1", () => {
    for (const f of ["redlines.yaml", "change-classes.yaml", "review-matrix.yaml", "environments.yaml"]) {
      const data = parseYaml(readFileSync(resolve(ROOT, "policy", f), "utf8"));
      expect(data.version).toBe(1);
    }
  });
});
