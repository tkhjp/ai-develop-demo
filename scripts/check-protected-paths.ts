import { execSync } from "node:child_process";
import { loadPolicy } from "./lib/policy-loader.ts";
import { evaluatePaths } from "../src/policy/engine.ts";

function getChangedPaths(baseSha: string): string[] {
  const raw = execSync(`git diff --name-only ${baseSha}...HEAD`, { encoding: "utf8" });
  return raw.split("\n").filter(Boolean);
}

function parseArgs(argv: string[]): { base: string } {
  const idx = argv.indexOf("--base");
  if (idx === -1 || !argv[idx + 1]) throw new Error("usage: check-protected-paths --base <sha>");
  return { base: argv[idx + 1] };
}

async function main() {
  const { base } = parseArgs(process.argv.slice(2));
  const policy = loadPolicy(process.cwd());
  const paths = getChangedPaths(base);
  const r = evaluatePaths(paths, policy.redlines);

  if (r.blocked) {
    process.stderr.write(`protected path violation: ${r.reason}\n`);
    process.exit(1);
  }
  process.stdout.write(`no protected path violations. ${paths.length} files checked.\n`);
}

main().catch((err) => {
  process.stderr.write(String(err) + "\n");
  process.exit(1);
});
