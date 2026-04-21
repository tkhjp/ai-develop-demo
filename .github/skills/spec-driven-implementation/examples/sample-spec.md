# 機能仕様: 例 — GET /items

## 背景
一覧取得エンドポイントを提供する。

## 受け入れ条件
1. 認証なしで GET /items は 200 を返し、配列を返す。
2. クエリ `?limit=10` でサイズ上限を指定できる。

## 非ゴール
- 認可ロール制御
- 永続化 (in-memory)

## 影響ファイル
- src/routes/items.ts
- tests/unit/routes-items.test.ts
