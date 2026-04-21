/** MOCK — PoC用のモック起動エントリ。実運用では使用しないでください。 */
import { buildApp } from "./app.ts";

const port = Number(process.env.PORT ?? 3000);
const app = buildApp();

app.listen({ port, host: "0.0.0.0" }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
