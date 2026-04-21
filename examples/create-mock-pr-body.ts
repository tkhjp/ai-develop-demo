/** MOCK — PoC 用の PR 本文サンプル生成。実運用では使用しないでください。 */
const body = `# PR: POST /items を追加

## 概要
Fastify API に \`POST /items\` エンドポイントを追加。Bearer 認証と user_id ベースの rate limit 付き。

## 変更内容
- src/routes/items.ts: POST /items ハンドラを追加
- src/auth/verify-token.ts: 既存 (変更なし)
- tests/unit/routes-items.test.ts: 認証・rate limit・入力検証のテスト追加

## 変更クラス
normal

## テスト
- \`npm run test\`: pass
- \`npm run policy:check\`: pass
- 追加テスト: 5 件 (401, 400, 201, 429 + 無効トークン)

## レビュー観点
- Authorization ヘッダがログに出ていないか
- rate limit のウィンドウサイズが spec 通りか (60 秒)

## ロールバック
revert 1 コミットで戻る。影響は src/routes/items.ts と tests/ のみ。

## 関連
- Spec: specs/example-feature.md
`;

process.stdout.write(body);
