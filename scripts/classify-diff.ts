import { execSync } from "node:child_process";
import { loadPolicy } from "./lib/policy-loader.ts";
import { classifyPaths } from "./lib/change-classifier.ts";

function getChangedPaths(baseSha: string): string[] {
  const raw = execSync(`git diff --name-only ${baseSha}...HEAD`, {
    encoding: "utf8",
  });
  return raw.split("\n").filter(Boolean);
}

function parseArgs(argv: string[]): { base: string } {
  const idx = argv.indexOf("--base");
  if (idx === -1 || !argv[idx + 1]) {
    throw new Error("usage: classify-diff --base <sha>");
  }
  return { base: argv[idx + 1] };
}

async function main() {
  const { base } = parseArgs(process.argv.slice(2));
  const policy = loadPolicy(process.cwd());
  const paths = getChangedPaths(base);
  const cls = classifyPaths(paths, policy.changeClasses);

  process.stdout.write(
    JSON.stringify({ base, paths, class: cls }, null, 2) + "\n",
  );
}

main().catch((err) => {
  process.stderr.write(String(err) + "\n");
  process.exit(1);
});
