/** MOCK — PoC用の超簡略 Bearer 検証。実運用では使用しないでください。 */
export type VerifyResult = { userId: string } | null;

export async function verifyBearer(token: string): Promise<VerifyResult> {
  const signingKey = process.env.AUTH_SIGNING_KEY;
  if (!signingKey) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const userId = token.slice(0, dot);
  const keyPart = token.slice(dot + 1);
  if (keyPart !== signingKey) return null;
  if (userId.length === 0) return null;
  return { userId };
}
