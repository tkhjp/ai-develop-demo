---
applyTo: "src/**/*.ts"
---

> この設定は実動作します。参照先の `src/` は PoC 用のサンプルです。

# バックエンド実装指示 (src/**/*.ts)

- Fastify プラグインは `(fastify, opts, done)` 形式で書く。
- スキーマ検証は `zod` を使う。Fastify の `schema` オプションに流す。
- `console.log` を使わない。`fastify.log` または `request.log` を使う。
- 外部 I/O は `src/lib/` か専用モジュールに隔離し、route ハンドラに直書きしない。
- エラーレスポンスは `{ error: string, code?: string }` の形式で統一する。
- `process.env.*` は起動時に一度読み、module level の const に入れる。
