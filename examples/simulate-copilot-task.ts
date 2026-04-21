/** MOCK — PoC 用のローカル end-to-end シミュレーション。実運用では使用しないでください。 */
import { readFileSync } from "node:fs";
import { buildTaskPrompt } from "../src/copilot/prompt-adapter.ts";
import { discoverSkills } from "../src/copilot/skill-discovery.ts";

console.log("=== Simulated Copilot cloud agent task ===\n");
console.log("[1] Discover skills");
for (const s of discoverSkills(process.cwd())) {
  console.log(`    - ${s.name}: ${s.path}`);
}

console.log("\n[2] Read spec");
const spec = readFileSync("specs/example-feature.md", "utf8");
console.log(`    first line: ${spec.split("\n")[0]}`);

console.log("\n[3] Build /task prompt");
const prompt = buildTaskPrompt({
  specPath: "specs/example-feature.md",
  implementationScope: ["src/routes/items.ts", "tests/unit/routes-items.test.ts"],
});
console.log(prompt);

console.log("\n[4] (simulated) user: 計画承認");
console.log("[5] (simulated) safe-implementer runs, edits src/routes/items.ts");
console.log("[6] PR body drafted (see examples/create-mock-pr-body.ts)");
