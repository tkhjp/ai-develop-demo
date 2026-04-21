# 秘密情報チェックリスト

## S-1 ハードコード
- `process.env.*` 以外で key / token を直接書いていないか
- テストフィクスチャは `tests/fixtures/` に隔離されているか

## S-2 gitignore
- `.env`, `.env.*`, `*.pem`, `secrets/**` が `.gitignore` に含まれているか

## S-3 ログ出力
- logger の `redact` 設定が Authorization / token を含むか
- ログにトークン断片が漏れていないか

## S-4 config ファイル
- yaml / json に secret が入っていないか
- `environments.yaml` の protected_secrets に新規追加されているか

## S-5 scan-secrets ヒット
- `npm run policy:scan-secrets` が 0 exit するか
- 偽陽性の場合は `EXCLUDE_GLOBS` への追加を提案する
