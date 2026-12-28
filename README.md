# hono-my-app

Hono + Cloudflare Workers を使ったバックエンドAPI学習プロジェクト。

**話しかけるだけで、メモを残して、あとから探せる AI チャット**の裏側（API）です。

「これメモしておいて」「前に書いた旅行の話、どれだっけ」のような頼みごとを Gemini が読み取り、メモの作成・一覧・検索・要約、Web の検索などの道具を選んで動かします。検索には埋め込みベクトルを使い、言葉がぴったり同じでなくても近いメモを探します。

<img src="docs/hero.png" width="720" alt="ふわふわ浮かぶたくさんのメモを、青い小さなロボットが机の上に集めている絵（イメージ）">

画面はありません。動かすと、`/ui`（Swagger UI）で API を試せます。

## しくみ

```mermaid
flowchart LR
    U["使う人のアプリ"] -->|JWT つきで呼ぶ| A
    subgraph CW["Cloudflare Workers"]
        A["Hono<br/>認証・入力の確認"] --> M["/memos<br/>メモの読み書き"]
        A --> C["/chat<br/>AI チャット"]
        C --> T["道具<br/>メモ・Web 検索・問診の記録"]
    end
    C <-->|どの道具を使うか| G["Gemini"]
    M --> S[("Supabase<br/>PostgreSQL")]
    T --> S
    C -->|会話の履歴| S
```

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
