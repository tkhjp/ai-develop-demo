const STDIN_TIMEOUT_MS = 5000;

export async function readHookInput<T>(): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let data = "";
    const timer = setTimeout(() => {
      reject(new Error(`hook stdin read exceeded ${STDIN_TIMEOUT_MS}ms`));
    }, STDIN_TIMEOUT_MS);

    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => {
      clearTimeout(timer);
      try {
        resolve(JSON.parse(data) as T);
      } catch (err) {
        reject(err);
      }
    });
    process.stdin.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

export function writeDecision(
  permissionDecision: "allow" | "deny" | "ask",
  permissionDecisionReason: string,
): void {
  process.stdout.write(
    JSON.stringify({ permissionDecision, permissionDecisionReason }),
  );
}

export function writeNoop(): void {
  process.stdout.write(JSON.stringify({}));
}

export function writeBanner(systemMessage: string): void {
  process.stdout.write(JSON.stringify({ systemMessage }));
}

export function debugLog(msg: string): void {
  if (process.env.DEBUG_HOOKS === "1") {
    process.stderr.write(`[hook-debug] ${msg}\n`);
  }
}
