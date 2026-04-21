# Hooks

このディレクトリは GitHub Copilot cloud agent / CLI / preview IDE モードから
読み込まれる hooks 設定を置く場所です。`.github/hooks/policy-hooks.json` は
**default branch に存在する必要があります** (cloud agent 動作要件)。

## 責務

hooks が担うこと:
- runtime でのヒントと soft block (deny decision)
- セッション境界での state 引き継ぎ (handoff)
- 監査ログ
- 計画承認状態の管理 (`.agent-state/plan-approved` marker)

hooks が担わないこと:
- merge 可否の最終判定 → rulesets + CODEOWNERS
- deploy 可否の最終判定 → environments
- secret 漏えいの最終遮断 → GitHub secret scanning + push protection

## Event list

| Event | Script | Timeout | 役割 |
|---|---|---|---|
| `sessionStart` | `scripts/hook-session-start.ts` | 30s | 保護パス / 危険コマンドのリマインダを banner で注入。handoff があれば読み込む。 |
| `userPromptSubmitted` | `scripts/hook-user-prompt.ts` | 15s | 計画未承認で「実装して」と言われたら deny。「plan approved」「計画承認」で marker を立てる。 |
| `preToolUse` | `scripts/hook-pre-tool-use.ts` | 15s | `bash` に対する dangerous command、`edit`/`create` に対する protected path、`read` に対する sensitive path を deny。 |
| `postToolUse` | `scripts/hook-post-tool-use.ts` | 15s | 変更クラスを分類し audit log に記録、banner で通知。 |
| `sessionEnd` | `scripts/hook-session-end.ts` | 30s | `.agent-state/handoff.md` を書き出し、marker をクリア。 |

## 実行モデル

- スクリプトは `npx -y tsx ./scripts/hook-*.ts` で起動されます。
- 初回起動時に `tsx` の解決で ~10 秒程度かかります。デモ前に 1 回実行して warm up してください。
- stdin に event ごとの入力 JSON (`timestamp`, `cwd`, `toolName`, `toolArgs` ...) が渡ります。
- stdout に decision JSON を返します: `{permissionDecision: "deny"|"allow"|"ask", permissionDecisionReason}` または `{systemMessage}` または `{}` (noop)。

## プラットフォーム間の差異

- **Cloud agent (GitHub.com `/task`)**: `deny` が最も確実。`ask` は `deny + 指示文` で代替してください。
- **Copilot CLI**: `allow` / `deny` / `ask` がフル対応。
- **IDE agent mode (VS Code)**: 2026-04 時点で preview。挙動は preview 仕様に依存します。

## デバッグ

```bash
# 全 fixture をドライラン
npm run hooks:dry-run

# 特定の hook に input を流す
echo '{"toolName":"bash","toolArgs":"{\"command\":\"git push --force\"}"}' | \
  npx tsx scripts/hook-pre-tool-use.ts

# 詳細ログ
DEBUG_HOOKS=1 npm run hooks:dry-run
```

## `.agent-state/` の扱い

hooks は `.agent-state/` にセッションローカルな情報を書きます:
- `plan-approved` — 計画承認 marker (sessionEnd でクリア)
- `audit.log` — 変更の分類ログ
- `handoff.md` — 次セッション用の handoff

このディレクトリは `.gitignore` に入っており、cloud agent sandbox では
毎回新規に作られます。永続化は想定していません。
