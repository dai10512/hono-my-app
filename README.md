# hono-my-app

Hono + Cloudflare Workers を使ったバックエンドAPI学習プロジェクト。

## 技術構成

| 役割 | 技術 |
|---|---|
| フレームワーク | **Hono** — 軽量なWebフレームワーク |
| ホスティング | **Cloudflare Workers** — エッジ環境でのサーバーレス実行 |
| データベース | **Supabase** — PostgreSQL ベースのBaaS |
| AI | **Gemini (Google GenAI)** — テキスト生成・埋め込みベクトル生成 |
| スキーマ | **Zod + @hono/zod-openapi** — バリデーション & OpenAPI自動生成 |
| 認証 | **jose** — JWTの検証 |

## 主要バージョン

| パッケージ | バージョン |
|---|---|
| Node.js | v25.9.0 |
| Hono | ^4.12.26 |
| TypeScript | 5.8.3 (wrangler 内蔵) |
| Wrangler | 4.103.0 |
| Zod | ^4.4.3 |
| @hono/zod-openapi | ^1.4.0 |
| @google/genai | ^2.10.0 |
| @supabase/supabase-js | ^2.108.2 |

## ホスティング

**Cloudflare Workers** でホスティング。デプロイは以下のコマンド一つで完結。

```txt
npm run deploy
```

- エッジ環境で動作（サーバーレス）
- `wrangler.jsonc` で設定管理

## セットアップ

```txt
npm install
npm run dev
```

```txt
npm run deploy
```

[For generating/synchronizing types based on your Worker configuration run](https://developers.cloudflare.com/workers/wrangler/commands/#types):

```txt
npm run cf-typegen
```

Pass the `CloudflareBindings` as generics when instantiating `Hono`:

```ts
// src/index.ts
const app = new Hono<{ Bindings: CloudflareBindings }>()
```
