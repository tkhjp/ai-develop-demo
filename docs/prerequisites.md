> このリポジトリは Agent Skills / custom agents / hooks / ガードレールの組み合わせを示す PoC です。

# 前提条件

## GitHub 側

- GitHub アカウント (個人 or org)。
- Copilot subscription:
  - Copilot Pro または Copilot Business。
  - **cloud agent が有効** であること (org の場合は admin が opt-in 済み)。
  - **hooks preview** にサインアップ済み (2026-04 時点で preview)。
- Repo:
  - public 推奨 (secret scanning + push protection が無料)。
  - private の場合は GitHub Advanced Security (GHAS) 必要。

## ローカル側

- Node.js 22 LTS 以上。
- `gh` CLI 認証済み (`gh auth status`)。
- 任意で `copilot` CLI (Copilot CLI サーフェイスのデモを行う場合)。

## 一度限りの手動設定

1. `CODEOWNERS`, `README.md`, `policy/environments.yaml` の `@OWNER` を置き換え:
   ```bash
   # macOS の例 (BSD sed):
   grep -rl "@OWNER" . --include="*.md" --include="*.yaml" --include="CODEOWNERS" | xargs sed -i '' 's/@OWNER/@your-handle/g'
   # Linux の例 (GNU sed):
   # grep -rl "@OWNER" . --include="*.md" --include="*.yaml" --include="CODEOWNERS" | xargs sed -i 's/@OWNER/@your-handle/g'
   ```
2. `.github/hooks/policy-hooks.json` が default branch (`main`) に入っていること。
3. `docs/governance.md` の手順で rulesets / environments / secret scanning を設定。

## 検証コマンド

```bash
npm install
npm run test         # unit + integration test は green
npm run hooks:dry-run  # 全 fixture が期待通りの decision を返す
npm run build        # tsc が通る
```

すべて pass すれば demo 準備完了。
