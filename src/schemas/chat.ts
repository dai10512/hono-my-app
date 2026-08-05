import { z } from '@hono/zod-openapi';

export const chatRequestSchema = z.object({
  text: z.string().openapi({ example: 'Hello World' }),
  // 会話を続けたい場合は、前回のレスポンスで返ってきたchat_idを入れる。
  // 省略すると新しい会話として開始される。
  chat_id: z
    .string()
    .optional()
    .openapi({ example: 'idhogehoge' }),
});

export const chatResponseSchema = z
  .object({
    reply: z
      .string()
      .openapi({ example: 'メモ「買い物リスト」を作成しました' }),
    chat_id: z.string().openapi({ example: 'idhogehoge' }),
  })
  .openapi('ChatResponse');
