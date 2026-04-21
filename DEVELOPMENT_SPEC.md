> このリポジトリは Agent Skills / custom agents / hooks / ガードレールの組み合わせを示す PoC です。
> hooks・policy engine・CI スクリプトは実動作しますが、サンプルアプリ (`src/routes/items.ts` など) と `specs/` はデモ用です。

# DEVELOPMENT_SPEC — GitHub Copilot Agent Skills × ガバナンス PoC

詳細設計は [`docs/superpowers/specs/2026-04-21-agent-skills-mock-repo-design.md`](docs/superpowers/specs/2026-04-21-agent-skills-mock-repo-design.md) を参照。本書はその簡約版。

## 目的

GitHub Copilot の Skills / custom agents / hooks と、GitHub のガードレール (rulesets / CODEOWNERS / environments / secret scanning / push protection) を 4 層で組み合わせる運用テンプレートを、PoC 用モックリポジトリとして具体化すること。

## アーキテクチャ

[`docs/architecture.md`](docs/architecture.md) を参照。

## Copilot Chat 入口

[`docs/copilot-chat-usage.md`](docs/copilot-chat-usage.md) を参照。

## 依存

| 依存 | 用途 |
|---|---|
| typescript | 主言語 |
| tsx | `npx -y tsx` で hooks 起動 |
| fastify | サンプル API |
| vitest | unit / integration テスト |
| yaml | policy YAML パース |
| zod | 設定バリデーション |
| minimatch | path glob |
| @types/node | Node 型 |

## セットアップ

[`docs/prerequisites.md`](docs/prerequisites.md) を参照。

## CI / テスト

- `ci.yml`: typecheck / test / build
- `policy-check.yml`: classify-diff / check-protected-paths / scan-secrets
- `copilot-hook-tests.yml`: hooks dry-run + integration test
- `deploy.yml`: **MOCK** (実デプロイなし)

## 安全境界

| 境界 | 仕組み |
|---|---|
| 実行時 soft block | hooks (`preToolUse` `deny`) |
| 受理判定 | rulesets + CODEOWNERS |
| secret | secret scanning + push protection |
| deploy | environments + required reviewers |

## 既知の制約

[`docs/copilot-chat-usage.md`](docs/copilot-chat-usage.md) の「既知の制約」セクションを参照。
