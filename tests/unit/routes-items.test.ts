/** MOCK — PoC 用のサンプルアプリのテストです。 */
import { describe, expect, it, beforeEach } from "vitest";
import { buildApp } from "../../src/app.ts";

beforeEach(() => {
  process.env.AUTH_SIGNING_KEY = "mock-signing-key";
});

function authHeader(userId = "alice"): Record<string, string> {
  return { authorization: `Bearer ${userId}.mock-signing-key` };
}

describe("POST /items", () => {
  it("returns 401 without Authorization", async () => {
    const app = buildApp();
    const r = await app.inject({ method: "POST", url: "/items", payload: { name: "x", price: 10 } });
    expect(r.statusCode).toBe(401);
  });

  it("returns 401 with invalid token", async () => {
    const app = buildApp();
    const r = await app.inject({
      method: "POST",
      url: "/items",
      headers: { authorization: "Bearer bogus.wrong-key" },
      payload: { name: "x", price: 10 },
    });
    expect(r.statusCode).toBe(401);
  });

  it("returns 400 on invalid body", async () => {
    const app = buildApp();
    const r = await app.inject({
      method: "POST",
      url: "/items",
      headers: authHeader(),
      payload: { name: "", price: -1 },
    });
    expect(r.statusCode).toBe(400);
  });

  it("returns 201 on valid input", async () => {
    const app = buildApp();
    const r = await app.inject({
      method: "POST",
      url: "/items",
      headers: authHeader(),
      payload: { name: "widget", price: 500 },
    });
    expect(r.statusCode).toBe(201);
    const body = r.json() as { id: string; name: string; price: number; createdAt: string };
    expect(body.name).toBe("widget");
    expect(body.price).toBe(500);
    expect(body.id).toMatch(/.+/);
    expect(new Date(body.createdAt).toString()).not.toBe("Invalid Date");
  });

  it("returns 429 when rate limit exceeded", async () => {
    const app = buildApp();
    let lastStatus = 201;
    for (let i = 0; i < 12; i++) {
      const r = await app.inject({
        method: "POST",
        url: "/items",
        headers: authHeader("ratebob"),
        payload: { name: "x", price: 1 },
      });
      lastStatus = r.statusCode;
    }
    expect(lastStatus).toBe(429);
  });
});
