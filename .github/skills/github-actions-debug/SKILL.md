---
name: github-actions-debug
description: GitHub Actions のワークフロー失敗を調査する。ユーザーが「Actions が失敗した」「ci.yml が赤い」「ログから原因を」と発話した時に使う。
---

> この設定は実動作します。参照先の `src/` / `specs/` は PoC 用のサンプルです。
> 実運用では各プロジェクトに合わせて調整してください。

# GitHub Actions 障害解析 スキル

1. 失敗した Job の最新ログを取得する（ユーザーが URL or ファイルを提示）。
2. `scripts/summarize-failure.sh` に相当する要約ロジックを実行し、失敗ステップ / エラー種別 / 影響範囲を抽出する。
3. 再現手順の候補を 2 つまで提案する（ローカル再現 / 最小再実行）。
4. 修正方針は Skill 内では決めない。修正自体は planner / safe-implementer の役割。
