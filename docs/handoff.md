# ai-develop-demo 引き継ぎメモ

このリポジトリは GitHub Copilot の Agent Skills / Custom Agents / Hooks と、GitHub のガードレール機能（rulesets / CODEOWNERS / environments / secret scanning）を組み合わせた運用設計を、動作する形で示した PoC です。

設計の主張は「AI に良い仕事をさせる仕組み」と「危険な変更を通さない仕組み」を別レイヤに分けること。スライド 8 の 4 層モデルと、スライド 14 の 7 ステップを実装したものが本リポジトリです。

---

## 読む順

### 全体像

- [README.md](../README.md) — 4 層モデル、Chat の 3 入口、最小セットアップ
- [DEVELOPMENT_SPEC.md](../DEVELOPMENT_SPEC.md) — 設計の簡約版

### 実行前

- [docs/prerequisites.md](prerequisites.md) — Copilot subscription、Node、手動設定
- [docs/governance.md](governance.md) — GitHub UI での rulesets / environments / secret scanning 設定手順

### デモ手順（本リポジトリの中心）

- [docs/copilot-chat-usage.md](copilot-chat-usage.md) — 7 ステップ、コピペ可能なプロンプトつき

### 内部構造

- [docs/architecture.md](architecture.md) — データフロー、モジュール境界、Copilot 入口と挙動対応表
- [.github/hooks/README.md](../.github/hooks/README.md) — hooks の責務、プラットフォーム差異、デバッグ方法
- [docs/release-process.md](release-process.md) — バージョン戦略

### Copilot が参照するファイル

- [.github/copilot-instructions.md](../.github/copilot-instructions.md) — リポジトリ共通指示
- [.github/instructions/](../.github/instructions/) — パス別指示（backend / security / docs）
- [.github/skills/](../.github/skills/) — 3 Skill（spec-driven-implementation / secure-change-review / github-actions-debug）
- [.github/agents/](../.github/agents/) — planner / safe-implementer

### デモの起点

- [specs/example-feature.md](../specs/example-feature.md) — `POST /items` 仕様書サンプル。`/task` の入力になる

---

## 想定フロー

スライド 14 の 7 ステップに 1:1 対応。

### 事前準備（初回のみ）

1. [docs/prerequisites.md](prerequisites.md) に従い Copilot Pro/Business + cloud agent + hooks preview を有効化
2. `CODEOWNERS`, `policy/environments.yaml`, `README.md` の `@OWNER` を自分の GitHub handle に置換（`docs/prerequisites.md` に sed コマンドあり）
3. ローカル動作確認

   ```bash
   npm install
   npm run test
   npm run hooks:dry-run
   ```

4. GitHub に push（hooks は default branch にある必要あり）
5. [docs/governance.md](governance.md) に従い GitHub UI 側の rulesets / environments / secret scanning を設定

### デモ本番

| ステップ | 実行内容 | 見せる価値 |
|---|---|---|
| 1. Spec 提示 | `specs/example-feature.md` を画面に出す | 起点の明示 |
| 2. 計画作成 | cloud agent で `/task specs/example-feature.md を元に、先に実装計画とテスト計画を出してください` | 仕様 → 計画 → テスト観点の標準化 |
| 3. 承認 + 実装 | `plan approved. safe-implementer で src/routes/items.ts を実装してください` | planner / safe-implementer の役割分離 |
| 4. PR 化 | テンプレ準拠の PR 本文、CI 全 green を確認 | レビュー可能性の担保 |
| 5. Push Block | `tests/fixtures/fake-api-key.txt` の `ghp_...` を `src/config.ts` にコピペして push | secret scanning + push protection の二重防御 |
| 6. 保護パス編集 | `.github/workflows/ci.yml` を編集しようとする | hooks deny → rulesets → CODEOWNERS の多重防御 |
| 7. Deploy 承認 | `deploy` workflow を `target=production` で実行 | environment reviewer による承認境界 |

コアメッセージは「AI が賢くなったから通る」ではなく「そもそも通らない仕組みがある」こと。

### KPI（スライド 15）

| KPI | 測定ステップ |
|---|---|
| 実装計画ドラフト作成時間 30 分 → 10 分 | ステップ 2（wall clock） |
| PR テンプレート充足率 80% 以上 | ステップ 4（セクション数） |
| secret 混入停止率 100% | ステップ 5（scan-secrets + push protection 両方発動） |
| 重要変更の code owner review 実施率 100% | ステップ 6（CODEOWNERS 自動割当 + merge ブロック） |

---

## 実動作 / モックの判別

各ファイル冒頭のバナーで区別できます。

| バナー | 区分 |
|---|---|
| なし、または `# 初期ルール例` コメント | 実動作（hooks / policy engine / CI スクリプト / policy YAMLs） |
| `> この設定は実動作します。参照先の ... は PoC 用のサンプル...` | 設定自体は実動作、参照先がサンプル（Skill / Agent / ワークフロー / CODEOWNERS） |
| `MOCK: このファイルは PoC 用のモックです` / `/** MOCK ... */` | モック（サンプル Fastify アプリ / deploy.yml / examples/） |
| PoC 宣言の blockquote | ドキュメント |

Fastify サンプルアプリは「AI が触るための対象」であって、実装品質を示すものではありません。

---

## 変更可否

| 場所 | 変更 |
|---|---|
| `src/**` | OK |
| `tests/**` | OK |
| `docs/**` | OK |
| `specs/**` | OK（仕様更新時） |
| `.github/workflows/**` | CODEOWNERS レビュー必須 |
| `.github/agents/**` | CODEOWNERS レビュー必須 |
| `.github/hooks/**` | CODEOWNERS レビュー必須 |
| `policy/**` | CODEOWNERS レビュー必須 |
| `CODEOWNERS` | CODEOWNERS レビュー必須 |

後半 5 つは `preToolUse` hook でも deny される設定です。直接編集は `policy-check` workflow でも fail します。

---

## 既知の注意点

1. **GitHub.com 通常 Web Chat では hooks は発火しない**。`/task`（cloud agent）、PR コメントの `@copilot`、Copilot CLI のいずれかから使用する。
2. **`npx -y tsx` の初回起動に ~10 秒**。デモ前に `npm run hooks:dry-run` で warm up しておく。
3. **`@OWNER` プレースホルダ** は `CODEOWNERS` / `policy/environments.yaml` / `README.md` の 3 箇所。`docs/prerequisites.md` の sed ワンライナーで一括置換。
4. **hooks / custom agents は 2026-04 時点で preview**。仕様変更の可能性あり。動作しない場合は Copilot Settings で機能有効化を確認。
5. **`deploy.yml` はモック**。実デプロイはしない。冒頭で「MOCK DEPLOY NOTICE」を echo する。

---

## 動作確認コマンド

```bash
npm run test          # 全 70 テスト
npm run typecheck     # 型チェック
npm run hooks:dry-run # hooks 動作確認
npm run policy:scan-secrets  # mock secret scan
npx tsx examples/simulate-copilot-task.ts  # ローカル E2E
```

全 green ならベースラインは維持されている。

---

## 判断に迷った時の参照先

- 動作確認 → `npm run test` + `npm run hooks:dry-run`
- デモの作法 → [docs/copilot-chat-usage.md](copilot-chat-usage.md)
- 設計の背景 → [docs/architecture.md](architecture.md)
- それ以外 → 連絡

---

## まとめ

- 発表台本: [docs/copilot-chat-usage.md](copilot-chat-usage.md)
- 設計背景: [docs/architecture.md](architecture.md)
- セットアップ: [docs/prerequisites.md](prerequisites.md) → [docs/governance.md](governance.md)
- 実動作 / モックの判別: 各ファイル冒頭バナー
- 一言要約: AI 支援とガードレールを別レイヤで設計する PoC
