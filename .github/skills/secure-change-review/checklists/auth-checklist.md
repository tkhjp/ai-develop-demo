# 認証・認可チェックリスト

## A-1 Bearer token 検証
- 受信トークンに対して署名検証を行っているか
- Bearer スキームの大小文字を正しく扱えているか
- 期限切れトークンを拒否しているか

## A-2 認可スコープ
- エンドポイントごとに必要な scope / role を宣言しているか
- 例外パスが documentation と一致しているか

## A-3 レート制限
- user_id ベースの rate limit が設定されているか
- 閾値はリクエスト追跡しやすい整数か (per-minute)

## A-4 セッション / クッキー
- `Secure`, `HttpOnly`, `SameSite` 設定を確認
- 失効フローが存在するか

## A-5 ログ
- Authorization ヘッダを redact しているか
- user_id 以外の PII をログに出していないか
