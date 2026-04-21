> このリポジトリは Agent Skills / custom agents / hooks / ガードレールの組み合わせを示す PoC です。
> hooks・policy engine・CI スクリプトは実動作しますが、サンプルアプリ (`src/routes/items.ts` など) と `specs/` はデモ用です。

# アーキテクチャ

## 4 層モデル

```
┌──────────────────────────────────────────────┐
│ Layer 1 — AI 支援 / 標準化                     │
│   .github/skills/**                           │
│   (spec-driven-implementation など)           │
├──────────────────────────────────────────────┤
│ Layer 2 — AI 支援 / 実行時制御                  │
│   .github/agents/** (planner / safe-impl.)   │
│   .github/hooks/policy-hooks.json             │
│   scripts/hook-*.ts                           │
├──────────────────────────────────────────────┤
│ Layer 3 — ガードレール / マージ境界              │
│   .github/CODEOWNERS                          │
│   rulesets (GitHub UI)                        │
├──────────────────────────────────────────────┤
│ Layer 4 — ガードレール / 公開 & デプロイ境界      │
│   environments (GitHub UI)                    │
│   secret scanning + push protection           │
└──────────────────────────────────────────────┘
```

hooks は実行中の soft block を担い、最終判定は Layer 3-4 が持つ。
両者を混ぜないことが設計の主張。

## データフロー

1. 開発者が `/task specs/example-feature.md を元に...` を cloud agent に投げる
2. `sessionStart` hook が policy banner を注入
3. `userPromptSubmitted` hook が「計画未承認での実装」を deny
4. `planner` agent が `spec-driven-implementation` Skill で計画出力
5. 開発者が `plan approved` を発話 → marker file が立つ
6. `safe-implementer` agent が実装開始
7. `preToolUse` hook が protected path / 危険コマンドを deny
8. `postToolUse` hook が変更を分類し audit log に記録
9. PR が作成され、`ci` / `policy-check` / `copilot-hook-tests` が実行
10. CODEOWNERS が必須レビュアを自動割当
11. merge → deploy ワークフロー → environment reviewer 承認

## ルールの single source of truth

`policy/*.yaml` が唯一の正本。hooks も CI スクリプトも skills も、
この 4 ファイルを参照する。ルールを増やしたい場合は YAML だけを編集する。

## 主要モジュール境界

- `src/policy/engine.ts` — 純粋関数。hooks と CI スクリプトの両方から呼ばれる。
- `scripts/lib/policy-loader.ts` — YAML ファイル -> パース済みオブジェクトへの変換。
- `scripts/lib/hook-io.ts` — stdin/stdout の薄いアダプタ。
- `scripts/hook-*.ts` — 各 hook event のエントリポイント。
- `src/app.ts` — Fastify factory (サンプルアプリ)。

## Copilot 入口と挙動対応表

| 入口 | hooks 対象 | path instructions 対象 |
|---|---|---|
| GitHub.com cloud agent (`/task`) | ○ | ○ |
| GitHub.com PR comment (`@copilot`) | ○ | ○ |
| GitHub.com code review | — | ○ |
| GitHub.com 通常 Web Chat | — | — |
| VS Code agent mode | preview | ○ |
| Copilot CLI (`/agent`) | ○ | △ (仕様更新あり) |
