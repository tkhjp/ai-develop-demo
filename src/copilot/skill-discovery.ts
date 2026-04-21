/** MOCK — PoC 用のスキル発見ヘルパ。実運用では調整してください。 */
import { readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

export type DiscoveredSkill = { name: string; path: string };

export function discoverSkills(rootDir: string): DiscoveredSkill[] {
  const base = join(rootDir, ".github/skills");
  if (!existsSync(base)) return [];
  const entries = readdirSync(base);
  const skills: DiscoveredSkill[] = [];
  for (const e of entries) {
    const skillDir = join(base, e);
    if (!statSync(skillDir).isDirectory()) continue;
    const skillFile = join(skillDir, "SKILL.md");
    if (existsSync(skillFile)) skills.push({ name: e, path: skillFile });
  }
  return skills;
}
