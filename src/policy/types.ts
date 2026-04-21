export type DangerousCommand = {
  pattern: string;
  reason: string;
};

export type PolicyRedlines = {
  version: number;
  protected_paths: string[];
  dangerous_commands: DangerousCommand[];
  sensitive_reads: string[];
};

export type ChangeClassName = "normal" | "sensitive" | "approval-required";

export type ChangeClassRule = {
  name: ChangeClassName;
  paths: string[];
};

export type ChangeClasses = {
  version: number;
  classes: ChangeClassRule[];
};

export type ReviewRequirement = {
  code_owner_required: boolean;
  min_reviewers: number;
  required_checks?: string[];
};

export type ReviewMatrix = {
  version: number;
  requirements: Record<ChangeClassName, ReviewRequirement>;
};

export type EnvironmentPolicy = {
  required_reviewers: string[];
  protected_secrets: string[];
  prevent_self_review?: boolean;
};

export type Environments = {
  version: number;
  environments: Record<string, EnvironmentPolicy>;
};

export type Policy = {
  redlines: PolicyRedlines;
  changeClasses: ChangeClasses;
  reviewMatrix: ReviewMatrix;
  environments: Environments;
};

export type Decision =
  | { blocked: true; reason: string }
  | { blocked: false };
