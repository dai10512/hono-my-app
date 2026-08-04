import { z } from '@hono/zod-openapi';

export const WebSearchSchema = z.object({
  query: z.string().min(1).describe('検索したい内容やキーワード'),
});
