> このファイルは PoC / デモ用のモックです。実ファイルではありません。
> デモの起点となる仕様書のサンプルとして存在します。

# 機能仕様: POST /items の追加

## 背景
既存の Fastify API に、認証と簡易レート制限を前提とした `POST /items`
エンドポイントを追加したい。デモ全体の起点となる仕様。

## 受け入れ条件
1. `Authorization: Bearer <token>` が欠落または無効な場合、401 を返す。
2. 同一 user_id から 1 分間に 10 回を超えるリクエストは 429 を返す。
3. リクエストボディは `{ name: string (1..80 chars), price: integer >= 0 }` を満たす。不正なら 400。
4. 成功時は 201 を返し、`{ id: string, name, price, createdAt: ISO8601 }` を含む。
5. ログには Authorization ヘッダを出力しない。

## 影響ファイル (想定)
- src/routes/items.ts (本実装)
- src/auth/verify-token.ts (既存流用)
- src/auth/rate-limit.ts (既存流用)
- tests/unit/routes-items.test.ts (新規)

## 非ゴール
- 永続化 (in-memory のみ)
- 認可ロール (全認証ユーザーが POST 可)

## ロールバック
変更はすべて `src/routes/items.ts` と `tests/` に閉じる。revert 1 コミットで戻る。
