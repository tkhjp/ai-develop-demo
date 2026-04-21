---
applyTo: "src/auth/**,src/**/secrets*.ts"
---

> この設定は実動作します。参照先の `src/` は PoC 用のサンプルです。

# セキュリティ実装指示 (src/auth/**, secrets*.ts)

- 秘密情報は必ず `process.env.*` 経由で取得する。リテラルで書かない。
- Bearer token 検証では署名検証と期限チェックの両方を行う。
- ログに Authorization ヘッダやトークンを出さない。`src/policy/redact.ts` の `redact()` を通す。
- 認可判定は route ハンドラの先頭で行い、body パース後に後回しにしない。
- レート制限は user_id 単位で実装する。未認証の場合は IP フォールバック。
