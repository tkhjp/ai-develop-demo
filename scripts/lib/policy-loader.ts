import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { z } from "zod";
import type { Policy, ReviewMatrix } from "../../src/policy/types.ts";

const redlinesSchema = z.object({
  version: z.number(),
  protected_paths: z.array(z.string()),
  dangerous_commands: z.array(
    z.object({ pattern: z.string(), reason: z.string() }),
  ),
  sensitive_reads: z.array(z.string()),
});

const changeClassesSchema = z.object({
  version: z.number(),
  classes: z.array(
    z.object({
      name: z.enum(["normal", "sensitive", "approval-required"]),
      paths: z.array(z.string()),
    }),
  ),
});

const reviewMatrixSchema = z.object({
  version: z.number(),
  requirements: z.record(
    z.enum(["normal", "sensitive", "approval-required"]),
    z.object({
      code_owner_required: z.boolean(),
      min_reviewers: z.number(),
      required_checks: z.array(z.string()).optional(),
    }),
  ),
});

const environmentsSchema = z.object({
  version: z.number(),
  environments: z.record(
    z.string(),
    z.object({
      required_reviewers: z.array(z.string()),
      protected_secrets: z.array(z.string()),
      prevent_self_review: z.boolean().optional(),
    }),
  ),
});

function loadYaml<T>(path: string, schema: z.ZodSchema<T>): T {
  const raw = readFileSync(path, "utf8");
  const data = parseYaml(raw);
  return schema.parse(data);
}

export function loadPolicy(rootDir: string): Policy {
  return {
    redlines: loadYaml(join(rootDir, "policy/redlines.yaml"), redlinesSchema),
    changeClasses: loadYaml(join(rootDir, "policy/change-classes.yaml"), changeClassesSchema),
    reviewMatrix: loadYaml(join(rootDir, "policy/review-matrix.yaml"), reviewMatrixSchema) as ReviewMatrix,
    environments: loadYaml(join(rootDir, "policy/environments.yaml"), environmentsSchema),
  };
}
