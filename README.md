# Agent Skills × ガバナンス設計 — Mock Repository

> **このリポジトリ全体が PoC / デモ用のモックです。**
> 実運用コード・実運用設定・実運用ワークフローではありません。
> Agent Skills, custom agents, hooks, CI, rulesets, environments の
> 組み合わせをデモンストレーションする目的で作成されています。

## 概要

このリポジトリは GitHub Copilot の **AI 支援層** と GitHub の **ガードレール層** を
分けて設計する 4 層モデルを、実際に動作するサンプルとして示すものです。

- **Layer 1 — AI 支援 / 標準化**：`.github/skills/**` (3 skills)
- **Layer 2 — AI 支援 / 役割分離 + 実行時制御**：`.github/agents/**` (planner / safe-implementer) + `.github/hooks/**`
- **Layer 3 — ガードレール / マージ境界**：rulesets + `CODEOWNERS`
- **Layer 4 — ガードレール / デプロイ境界と secret**：environments + secret scanning + push protection

hooks・policy engine・CI スクリプトは **実動作します**。
サンプル Fastify API (`src/routes/items.ts`) と `specs/` はデモ用です。

## Chat 入口

| 入口 | トリガ | 用途 |
|---|---|---|
| GitHub.com cloud agent | `/task <prompt>` | メインデモ |
| PR での反復 | PR コメントに `@copilot <instruction>` | レビュー駆動反復 |
| Copilot CLI | `copilot --agent=safe-implementer --prompt ...` | ローカル回帰 |

## セットアップ

1. `docs/prerequisites.md` の前提条件を満たす。
2. `npm install`
3. `npm run test`
4. `npm run hooks:dry-run`
5. `CODEOWNERS` と `policy/environments.yaml` の `@OWNER` を自分の GitHub handle に置き換える。
6. GitHub にプッシュし、`docs/governance.md` の手順で rulesets / environments / secret scanning を設定する。

## デモ

`docs/copilot-chat-usage.md` を参照。7 ステップの動線が記載されています。

## ドキュメント索引

- `DEVELOPMENT_SPEC.md` — 詳細仕様
- `docs/architecture.md` — 4 層アーキテクチャ
- `docs/copilot-chat-usage.md` — デモ手順と Chat 使用例
- `docs/governance.md` — rulesets / CODEOWNERS / environments 設定
- `docs/prerequisites.md` — 前提条件
- `docs/release-process.md` — バージョン戦略
