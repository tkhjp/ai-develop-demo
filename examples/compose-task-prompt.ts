/** MOCK — PoC 用の /task プロンプト組立デモ。実運用では使用しないでください。 */
import { buildTaskPrompt } from "../src/copilot/prompt-adapter.ts";

const prompt = buildTaskPrompt({
  specPath: "specs/example-feature.md",
  implementationScope: ["src/routes/items.ts", "tests/unit/routes-items.test.ts"],
  extraChecks: [
    "secure-change-review Skill を使って auth 観点を確認する",
    "Authorization ヘッダを log に出さないこと",
  ],
});

process.stdout.write(prompt + "\n");
