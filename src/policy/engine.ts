import { minimatch } from "minimatch";
import type { Decision, PolicyRedlines } from "./types.ts";

export function evaluateCommand(
  command: string,
  redlines: PolicyRedlines,
): Decision {
  for (const rule of redlines.dangerous_commands) {
    const re = new RegExp(rule.pattern);
    if (re.test(command)) {
      return { blocked: true, reason: rule.reason };
    }
  }
  return { blocked: false };
}

export function evaluatePaths(
  paths: string[],
  redlines: PolicyRedlines,
): Decision {
  for (const path of paths) {
    for (const glob of redlines.protected_paths) {
      if (minimatch(path, glob, { dot: true })) {
        return {
          blocked: true,
          reason: `保護パス ${glob} に一致: ${path}`,
        };
      }
    }
  }
  return { blocked: false };
}

export function evaluateSensitiveReads(
  paths: string[],
  redlines: PolicyRedlines,
): Decision {
  for (const path of paths) {
    for (const glob of redlines.sensitive_reads) {
      if (minimatch(path, glob, { dot: true })) {
        return {
          blocked: true,
          reason: `sensitive read ${glob} に一致: ${path}`,
        };
      }
    }
  }
  return { blocked: false };
}

export function evaluatePathsFromToolArgs(
  toolArgs: string,
  redlines: PolicyRedlines,
  field: "path" | "target_file" | "file" = "path",
): Decision {
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(toolArgs);
  } catch {
    return { blocked: false };
  }
  const target = parsed[field] ?? parsed.path ?? parsed.target_file ?? parsed.file;
  if (typeof target !== "string") return { blocked: false };
  return evaluatePaths([target], redlines);
}
