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

import { createRateLimiter } from "../../src/auth/rate-limit.ts";

describe("rateLimiter", () => {
  it("allows up to N per window", () => {
    const limiter = createRateLimiter({ limit: 3, windowMs: 60_000, now: () => 1000 });
    expect(limiter.check("alice").allowed).toBe(true);
    expect(limiter.check("alice").allowed).toBe(true);
    expect(limiter.check("alice").allowed).toBe(true);
    expect(limiter.check("alice").allowed).toBe(false);
  });

  it("resets after window elapses", () => {
    let t = 0;
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000, now: () => t });
    t = 500;
    expect(limiter.check("bob").allowed).toBe(true);
    t = 800;
    expect(limiter.check("bob").allowed).toBe(false);
    t = 2000;
    expect(limiter.check("bob").allowed).toBe(true);
  });

  it("tracks buckets per userId independently", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: () => 1000 });
    expect(limiter.check("alice").allowed).toBe(true);
    expect(limiter.check("bob").allowed).toBe(true);
    expect(limiter.check("alice").allowed).toBe(false);
  });
});
