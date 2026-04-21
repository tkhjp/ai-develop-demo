/** MOCK — PoC用のモック Fastify アプリ。実運用では使用しないでください。 */
import Fastify, { type FastifyInstance } from "fastify";
import { healthRoute } from "./routes/health.ts";
import { itemsRoute } from "./routes/items.ts";

export function buildApp(): FastifyInstance {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? "info",
      redact: ["req.headers.authorization", 'req.headers["x-api-key"]'],
    },
  });
  app.register(healthRoute);
  app.register(itemsRoute);
  return app;
}
