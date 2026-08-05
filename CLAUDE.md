# プロジェクト概要

Hono + Cloudflare Workers を使ったバックエンドAPIの学習プロジェクト。

## ユーザーについて

- バックエンド開発は初めて
- スマホのClaudeを見ながら、一つずつ機能を実装している学習中
- 一度に大量の変更を入れるより、一個ずつ理解しながら進めることを重視している

## 対応方針

- 実装の背景や意図をシンプルに説明する
- 一度に変更する範囲は小さく保つ
- バックエンド特有の概念（ミドルウェア、スキーマ、環境変数など）は丁寧に補足する

## スキーマ命名ルール（src/schemas/*.ts）

Zodスキーマの名前は、動詞の有無で「レスポンス用」か「リクエスト用」かを見分けられるようにする。

- 動詞なし・名詞のみ（例: `MemoSchema`, `MedicalIntakeSchema`）→ 描画・レスポンスに使う、そのリソースの実体そのもの
- 動詞あり（例: `CreateMemoSchema`, `GetMemoSchema`, `SearchMemoSchema`）→ 操作の入力・条件を表すリクエスト用の型
- CRUD的な「リソース」ではなく「アクション」の入出力を表す場合は `XxxRequestSchema` / `XxxResponseSchema` と明示する（例: `chat.ts` の `chatRequestSchema` / `chatResponseSchema`）
