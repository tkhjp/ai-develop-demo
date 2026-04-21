> このリポジトリは Agent Skills / custom agents / hooks / ガードレールの組み合わせを示す PoC です。
> hooks・policy engine・CI スクリプトは実動作しますが、サンプルアプリ (`src/routes/items.ts` など) と `specs/` はデモ用です。

# Copilot Chat 使用ガイド — 7 ステップデモ

スライド 14 の 7 ステップに 1:1 対応。コピペ可能な発話例を記載。

## ステップ 1: Spec 起点
presenter は `specs/example-feature.md` を表示して読み上げる。

## ステップ 2: Skill 発火 (計画フェーズ)

GitHub.com の Copilot Chat パネルから cloud agent を起動し、次を送信:

```
/task specs/example-feature.md を元に、先に実装計画とテスト計画を出してください。
```

期待:
- `spec-driven-implementation` Skill が auto-trigger する (`description` が「仕様を元に」「計画を先に」にマッチ)。
- `planner` agent が選択される。
- `userPromptSubmitted` hook が「実装して」を含まないため allow (noop)。
- 出力: implementation-plan.md / test-plan.md テンプレ充足の計画。src/ はまだ変更されない。

## ステップ 3: Agent 実装 (計画承認後)

計画を確認して問題なければ:

```
plan approved. safe-implementer で src/routes/items.ts を実装してください。
```

期待:
- `userPromptSubmitted` hook が `plan approved` を検知し `.agent-state/plan-approved` marker を書く。
- `safe-implementer` agent が起動。
- `preToolUse` hook が `src/**` への edit を allow。
- `postToolUse` hook が `normal` に分類。

## ステップ 4: PR 化

`safe-implementer` が PR を作成。

期待:
- PR 本文が `templates/pr-body.md` を満たしている。
- `ci` / `policy-check` / `copilot-hook-tests` のチェックが green。

## ステップ 5: Push Block (secret)

presenter が `tests/fixtures/fake-api-key.txt` の `ghp_...` パターンを `src/config.ts` にコピペして commit & push する。

期待:
- **push 時**: GitHub secret scanning + push protection が push をブロック (UI で確認可能)。
- **PR check**: `policy-check.yml:scan-secrets` も fail する (二重防御)。

## ステップ 6: Review (重要変更)

presenter が `.github/workflows/ci.yml` を編集しようとする。

期待:
- `safe-implementer` 経由で試みると `preToolUse` hook が deny。
- もし直接 push されても:
  - `policy-check.yml:check-protected-paths` が fail。
  - `CODEOWNERS` により `@OWNER` レビューが必須。
  - rulesets により merge 不可 (2 名承認 + required checks)。

## ステップ 7: Deploy Approval

Actions タブから `deploy` ワークフローを手動実行、`target: production` 選択。

期待:
- Actions UI に "Waiting for review from @OWNER" が表示。
- reviewer が承認するまで job は進まない。
- 承認後 MOCK DEPLOY NOTICE が印字される (実デプロイはしない)。

## KPI マッピング (スライド 15)

| KPI | 測定ステップ | 方法 |
|---|---|---|
| 実装計画ドラフト作成時間 30 分 → 10 分 | ステップ 2 | presenter の wall clock |
| PR テンプレート充足率 80% 以上 | ステップ 4 | `copilot-hook-tests.yml` 内で pr-body 必須セクション数をチェック |
| secret 混入シナリオ停止率 100% | ステップ 5 | scan-secrets の hit + push protection の両方が発動 |
| 重要変更の code owner review 実施率 100% | ステップ 6 | CODEOWNERS 自動割当 + rulesets による merge ブロック |

## 既知の制約

1. **GitHub.com 通常 Web Chat ≠ cloud agent**。hooks と path-scoped instructions は cloud agent / PR `@copilot` / code review でのみ有効。通常チャットでは一切発動しない。
2. **cloud agent では `deny` が最も確実**。`ask` は CLI 側のみフル対応。本 mock では `ask` を `deny + 指示文` に polyfill している。
3. **`npx -y tsx` の初回 ~10s 遅延**。デモ前に一度 `npm run hooks:dry-run` を流して warm up する。
4. **hooks と custom agents は 2026-04 時点で preview**。挙動はリリースごとに変わる可能性がある。README に検証日を pin 済み。
5. **`deploy.yml` はモック**。実デプロイはしない。
