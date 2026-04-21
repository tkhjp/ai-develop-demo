/** MOCK — PoC用のモックルート。実運用では使用しないでください。 */
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { verifyBearer } from "../auth/verify-token.ts";
import { createRateLimiter } from "../auth/rate-limit.ts";

const ItemInput = z.object({
  name: z.string().min(1).max(80),
  price: z.number().int().nonnegative(),
});

const limiter = createRateLimiter({ limit: 10, windowMs: 60_000 });

type Item = { id: string; name: string; price: number; createdAt: string };

export async function itemsRoute(fastify: FastifyInstance): Promise<void> {
  fastify.post("/items", async (request, reply) => {
    const auth = request.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) {
      return reply.code(401).send({ error: "missing bearer" });
    }
    const verified = await verifyBearer(auth.slice("Bearer ".length));
    if (!verified) {
      return reply.code(401).send({ error: "invalid token" });
    }

    const rl = limiter.check(verified.userId);
    if (!rl.allowed) {
      reply.header("retry-after", Math.ceil((rl.retryAfterMs ?? 0) / 1000));
      return reply.code(429).send({ error: "rate limited" });
    }

    const parse = ItemInput.safeParse(request.body);
    if (!parse.success) {
      return reply.code(400).send({ error: "invalid body", issues: parse.error.issues });
    }

    const item: Item = {
      id: randomUUID(),
      name: parse.data.name,
      price: parse.data.price,
      createdAt: new Date().toISOString(),
    };
    return reply.code(201).send(item);
  });
}
