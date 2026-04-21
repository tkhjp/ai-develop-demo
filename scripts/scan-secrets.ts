import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

type Hit = { file: string; line: number; pattern: string; snippet: string };

const PATTERNS: { name: string; re: RegExp }[] = [
  { name: "GitHub PAT", re: /ghp_[A-Za-z0-9]{30,}/g },
  { name: "GitHub OAuth", re: /gho_[A-Za-z0-9]{30,}/g },
  { name: "Slack token", re: /xox[baprs]-[A-Za-z0-9-]+/g },
  { name: "AWS access key", re: /AKIA[0-9A-Z]{16}/g },
];

const EXCLUDE_GLOBS = [/^tests\/fixtures\//, /^\.agent-state\//, /^node_modules\//];

function listTracked(): string[] {
  const raw = execSync("git ls-files", { encoding: "utf8" });
  return raw.split("\n").filter(Boolean);
}

function scanFile(path: string): Hit[] {
  if (!existsSync(path)) return [];
  const content = readFileSync(path, "utf8");
  const hits: Hit[] = [];
  const lines = content.split("\n");
  for (const { name, re } of PATTERNS) {
    for (let i = 0; i < lines.length; i++) {
      if (re.test(lines[i])) {
        hits.push({ file: path, line: i + 1, pattern: name, snippet: lines[i].slice(0, 80) });
      }
      re.lastIndex = 0;
    }
  }
  return hits;
}

async function main() {
  const files = listTracked().filter((p) => !EXCLUDE_GLOBS.some((re) => re.test(p)));
  const hits: Hit[] = [];
  for (const f of files) hits.push(...scanFile(f));

  if (hits.length > 0) {
    process.stderr.write("MOCK secret scan hits:\n");
    for (const h of hits) {
      process.stderr.write(`  ${h.file}:${h.line} (${h.pattern}) ${h.snippet}\n`);
    }
    process.stderr.write(
      "\nNote: this is a MOCK scanner. GitHub secret scanning + push protection is the authoritative source.\n",
    );
    process.exit(1);
  }
  process.stdout.write(`no secret patterns matched. ${files.length} files scanned.\n`);
}

main().catch((err) => {
  process.stderr.write(String(err) + "\n");
  process.exit(1);
});
