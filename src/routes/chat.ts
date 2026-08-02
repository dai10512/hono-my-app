import {
  createRoute,
  OpenAPIHono,
  z,
} from '@hono/zod-openapi';
import type { Env } from '../types';
import { getGeminiClient } from '../lib/gemini';
import { GeminiModel } from '../lib/constants';
import { GeminiInteractionSchema } from '../schemas/chat';
import { chatRequestSchema } from '../schemas/chat';
import { memoDefinitions } from '../definitions/memo_definitions';
import { Context } from 'hono';
import { getSupabase, getUserId } from '../lib/supabase';

// const getGeminiChatRoute = createRoute({
//   method: 'get',
//   path: '/chat',
//   request: {
//     query: GeminiChatQuerySchema,
//   },
//   responses: {
//     200: {
//       content: {
//         'application/json': {
//           schema: GeminiInteractionSchema,
//         },
//       },
//       description: 'Geminiが応答しました',
//     },
//     500: { description: 'エラーが発生しました' },
//   },
// });

const postGeminiChatRoute = createRoute({
  method: 'post',
  path: '/chat',
  request: {
    body: {
      content: {
        'application/json': {
          schema: chatRequestSchema,
        },
      },
    },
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

export const chatRoute = new OpenAPIHono<Env>();

chatRoute.openapi(postGeminiChatRoute, async (c) => {
  const ai = getGeminiClient(c);
  const { text } = c.req.valid('json');
  const interaction = await ai.models.generateContent({
    model: GeminiModel.flash,
    contents: [
      {
        role: 'user',
        parts: [{ text: text }],
      },
    ],
    config: {
      tools: memoDefinitions,
    },
  });

  const parts =
    interaction?.candidates?.[0]?.content?.parts;
  const functionCallPart = parts?.find(
    (part) => part.functionCall,
  )?.functionCall;

  let reply: string | undefined;
  if (functionCallPart) {
    const { name, args } = functionCallPart;
    reply = await toolHandlers(c, name, args);
  } else {
    reply = parts?.map((part) => part.text).join('\n');
  }
  return c.json({ reply }, 200);
});

const toolHandlers = async (
  c: Context<Env>,
  funcName: string | undefined,
  args: Record<string, unknown> | undefined,
): Promise<string> => {
  if (funcName == 'create_memo') {
    const supabase = getSupabase(c);
    const userId = getUserId(c);
    const title = args?.title as string;
    const { data, error } = await supabase
      .from('memos')
      .insert([{ title: title, user_id: userId }])
      .select('id,title,created_at')
      .single();
    if (error) {
      console.error('Error inserting memo:', error);
      return 'Failed to create memo.';
    }
    return `title: ${data.title}, Created At: ${data.created_at}`;
  }
  return 'hogehoge';
};
