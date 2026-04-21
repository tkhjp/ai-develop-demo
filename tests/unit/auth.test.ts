/** MOCK — PoC 用のサンプルアプリのテストです。 */
import { describe, expect, it, beforeEach } from "vitest";
import { verifyBearer } from "../../src/auth/verify-token.ts";

describe("verifyBearer", () => {
  beforeEach(() => {
    process.env.AUTH_SIGNING_KEY = "mock-signing-key";
  });

  it("returns userId for valid token", async () => {
    const r = await verifyBearer("user-alice.mock-signing-key");
    expect(r).toEqual({ userId: "user-alice" });
  });

  it("returns null for missing key match", async () => {
    const r = await verifyBearer("user-alice.wrong-key");
    expect(r).toBeNull();
  });

  it("returns null for missing dot", async () => {
    const r = await verifyBearer("no-dot-token");
    expect(r).toBeNull();
  });

  it("returns null for empty", async () => {
    const r = await verifyBearer("");
    expect(r).toBeNull();
  });
});
