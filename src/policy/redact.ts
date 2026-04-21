const SECRET_PATTERNS: RegExp[] = [
  /ghp_[A-Za-z0-9]{30,}/g,
  /gho_[A-Za-z0-9]{30,}/g,
  /xox[baprs]-[A-Za-z0-9-]+/g,
  /AKIA[0-9A-Z]{16}/g,
  /(?<=Authorization:\s*Bearer\s+)[A-Za-z0-9._-]+/g,
];

const REPLACEMENT = "[REDACTED]";

export function redact(input: string): string {
  let out = input;
  for (const re of SECRET_PATTERNS) {
    out = out.replace(re, REPLACEMENT);
  }
  return out;
}
