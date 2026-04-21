> このリポジトリは Agent Skills / custom agents / hooks / ガードレールの組み合わせを示す PoC です。

# リリース手順 (PoC 版)

## バージョン戦略

- `package.json` の `version` は semver。
- `v0.1.0` — 最初の demo-ready 版。
- `v0.2.0` — hook 拡張 (ask 対応など) 後。
- `v1.0.0` — MCP 連携を追加した Phase 3 達成後。

## 変更記録

- git log を一次情報として扱う。Conventional Commits 前提。
- 顕著な変更は GitHub Release に changelog として起こす。

## Skill / Agent 変更時のチェック

- `.github/skills/**`, `.github/agents/**` の変更は `sensitive` クラス。code owner レビュー必須。
- skill の `description` を変えた場合、auto-trigger 挙動が変わる可能性がある点を PR 本文に明記する。

## 将来: `gh skill publish`

本 PoC は仓庫内部利用前提で `.github/skills/*` に配置している。将来的に `gh skill`
エコシステムで配布したい場合は、同一 SKILL を `skills/*/SKILL.md` にもミラーし、
`gh skill publish --dry-run` で検証する。
