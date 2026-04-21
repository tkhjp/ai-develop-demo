/** MOCK — PoC 用のプロンプト組立器。実運用では調整してください。 */
export type TaskPromptOptions = {
  specPath: string;
  planApproved?: boolean;
  implementationScope: string[];
  extraChecks?: string[];
};

export function buildTaskPrompt(opts: TaskPromptOptions): string {
  const scope = opts.implementationScope.map((s) => `- ${s}`).join("\n");
  const checks = (opts.extraChecks ?? []).map((c) => `- ${c}`).join("\n");
  const parts: string[] = [
    `/task ${opts.specPath} を読み、先に実装計画とテスト計画を作成してください。`,
    opts.planApproved
      ? `計画は承認済みです。実装に進んでください。`
      : `計画が未承認の場合は、実装に入らず計画を先に提示してください。`,
    `触ってよい範囲:\n${scope}`,
  ];
  if (checks) parts.push(`追加チェック:\n${checks}`);
  parts.push(`最後に PR 本文の下草案を出力してください。`);
  return parts.join("\n\n");
}

export function buildPrComment(instruction: string): string {
  return `@copilot ${instruction}`;
}
