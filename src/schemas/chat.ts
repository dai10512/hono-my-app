import { z } from '@hono/zod-openapi';

export const chatRequestSchema = z.object({
  text: z.string().openapi({ example: 'Hello World' }),
});

export const chatResponseSchema = z
  .object({
    reply: z
      .string()
      .openapi({ example: 'メモ「買い物リスト」を作成しました' }),
  })
  .openapi('ChatResponse');
