> この設定は実動作します。参照先の `src/` / `specs/` は PoC 用のサンプルです。
> 実運用では各プロジェクトに合わせて調整してください。

# リポジトリ共通指示

このリポジトリは PoC / デモ用のモックです。変更を行う場合、以下を守ること。

## 開発フロー
1. まず `specs/` 配下を読む。存在しない仕様を勝手に生やさない。
2. 実装前に計画を出す。`spec-driven-implementation` Skill を使う。
3. 計画承認 (`plan approved` / `計画承認`) を受けてから `src/` を編集する。

## 触ってよい範囲
- 書き込み: `src/**`, `tests/**`, `docs/**`, `specs/**` (明示的な仕様変更指示がある場合のみ)
- 書き込み禁止: `.github/workflows/**`, `.github/agents/**`, `.github/hooks/**`, `policy/**`, `infra/prod/**`, `CODEOWNERS`
  - 該当する変更が必要な場合は **パッチ案の提示のみ** に留め、実ファイルを書き換えない。

## スキルとエージェント
- Skill: `spec-driven-implementation`, `secure-change-review`, `github-actions-debug`
- Agent: `planner`, `safe-implementer`

## PR 要件
- PR 本文は `templates/pr-body.md` の構造を満たす。
- `ci` と `policy-check` は green 必須。
- 変更クラスが approval-required の場合、code owner 2 名のレビューが必須。

## 禁止事項
- `.env`, `*.pem`, `secrets/**` の読み取り
- `git push --force`, `git commit --no-verify`, `rm -rf /`, `kubectl apply` on prod
