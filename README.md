# hono-my-app

Hono + Cloudflare Workers を使ったバックエンドAPI学習プロジェクト。

## 主要バージョン

| パッケージ | バージョン |
|---|---|
| Node.js | v25.9.0 |
| Hono | ^4.12.26 |
| TypeScript | wrangler 内蔵 |
| Wrangler | ^4.4.0 |
| Zod | ^4.4.3 |
| @hono/zod-openapi | ^1.4.0 |
| @google/genai | ^2.10.0 |
| @supabase/supabase-js | ^2.108.2 |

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
