import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import type { Env } from '../types';
import { getGeminiClient } from '../lib/gemini';
import { GeminiModel } from '../lib/constants';
import { GeminiInteractionSchema } from '../schemas/gemini';

const getGeminiChatRoute = createRoute({
  method: 'get',
  path: '/gemini-chat',
  request: {
    query: z.object({
      text: z.string().openapi({ example: 'Hello World' }),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: GeminiInteractionSchema,
        },
      },
      description: 'Geminiが応答しました',
    },
    500: { description: 'エラーが発生しました' },
  },
});

export const geminiChatRoute = new OpenAPIHono<Env>();

geminiChatRoute.openapi(getGeminiChatRoute, async (c) => {
  const ai = getGeminiClient(c);
  const { text } = c.req.valid('query');

  const interaction = await ai.interactions.create({
    model: GeminiModel.flash,
    input: text,
  });

  if (!interaction.output_text) {
    return c.json({ error: 'no response text' }, 500);
  }

  return c.json(interaction, 200);
});
