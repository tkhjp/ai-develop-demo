import { minimatch } from "minimatch";
import type { ChangeClassName, ChangeClasses } from "../../src/policy/types.ts";

const SEVERITY: Record<ChangeClassName, number> = {
  normal: 0,
  sensitive: 1,
  "approval-required": 2,
};

export function classifyPath(
  path: string,
  rules: ChangeClasses,
): ChangeClassName {
  let current: ChangeClassName = "normal";
  for (const rule of rules.classes) {
    for (const glob of rule.paths) {
      if (minimatch(path, glob, { dot: true })) {
        if (SEVERITY[rule.name] > SEVERITY[current]) {
          current = rule.name;
        }
      }
    }
  }
  return current;
}

export function classifyPaths(
  paths: string[],
  rules: ChangeClasses,
): ChangeClassName {
  let current: ChangeClassName = "normal";
  for (const path of paths) {
    const c = classifyPath(path, rules);
    if (SEVERITY[c] > SEVERITY[current]) current = c;
  }
  return current;
}
