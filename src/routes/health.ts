/** MOCK — PoC用のモックルート。実運用では使用しないでください。 */
import type { FastifyInstance } from "fastify";

export async function healthRoute(fastify: FastifyInstance): Promise<void> {
  fastify.get("/health", async () => ({ status: "ok" }));
}
