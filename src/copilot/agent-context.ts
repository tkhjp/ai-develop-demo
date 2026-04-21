/** MOCK — PoC 用のコンテキスト型。実運用では調整してください。 */
export type AgentContext = {
  specPath?: string;
  planApproved: boolean;
  allowedScopes: string[];
  changeClass?: "normal" | "sensitive" | "approval-required";
};
