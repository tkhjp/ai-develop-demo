> このリポジトリは Agent Skills / custom agents / hooks / ガードレールの組み合わせを示す PoC です。
> hooks・policy engine・CI スクリプトは実動作しますが、サンプルアプリ (`src/routes/items.ts` など) と `specs/` はデモ用です。

# ガバナンス設定ガイド

このリポジトリを初めて GitHub に push したあとに行う UI 設定手順。
コミット可能な YAML では表現できない部分を含む (rulesets / environments は repo settings)。

## 前提

- `.github/CODEOWNERS` の `@OWNER` を自分の GitHub handle か team に置き換え済み。
- `policy/environments.yaml` の `@OWNER` も置き換え済み。
- `main` branch に `.github/hooks/policy-hooks.json` が存在している。

## 1. Branch ruleset on `main`

Repo Settings → Rules → Rulesets → New branch ruleset
- Target: branch `main`
- Rules:
  - [x] Restrict deletions
  - [x] Block force pushes
  - [x] Require a pull request before merging
    - Required approvals: 1
    - Dismiss stale reviews on new commits
    - Require review from Code Owners
  - [x] Require status checks to pass before merging
    - Required: `ci`
    - Required: `policy-check`

## 2. Path ruleset for sensitive directories

新しい branch ruleset (同じく target `main`):
- Additional target: "Paths matching"
  - `.github/**`
  - `policy/**`
  - `infra/prod/**`
- Rules:
  - [x] Require a pull request before merging
    - Required approvals: **2**
    - Require review from Code Owners
  - [x] Require status checks to pass
    - Required: `ci`
    - Required: `policy-check`
    - Required: `copilot-hook-tests`

## 3. Environments

Repo Settings → Environments → New environment

### `staging`
- Deployment branches: `main` only
- Required reviewers: なし
- Environment secrets: `STAGING_DEPLOY_KEY` = (dummy)
  - デモなのでダミー値で良い。

### `production`
- Deployment branches: `main` only
- **Required reviewers: `@OWNER`** (自分以外を入れるか、self-review 禁止設定を併用)
- Prevent self-review: ON
- Wait timer: 0 (デモ用)
- Environment secrets:
  - `PROD_DEPLOY_KEY` = (dummy)
  - `PROD_DATABASE_URL` = (dummy)

## 4. Secret scanning + push protection

Repo Settings → Code security → Secret scanning
- [x] Secret scanning
- [x] Push protection

Public repo の場合は無料。Private repo では GitHub Advanced Security が必要。

## 5. CODEOWNERS 確認

Repo Settings → Code owners ではなく、`.github/CODEOWNERS` が検出されていることを
Repo Settings → General → Code owners で確認。

## 6. Copilot 有効化

Repo Settings → Copilot → Agents
- [x] Enable cloud agent for this repo
- [x] Hooks (preview): この repo で使う

## 7. Smoke test

ローカルで pass を確認したうえで feature branch を push し、PR を開く:

```bash
npm run test
npm run hooks:dry-run
npm run policy:check
```

全て green ならこの設定は完了。
