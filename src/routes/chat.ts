import {
  createRoute,
  OpenAPIHono,
  z,
} from '@hono/zod-openapi';
import type { Env } from '../types';
import { getGeminiClient } from '../lib/gemini';
import { GeminiModel } from '../lib/constants';
import {
  chatRequestSchema,
  chatResponseSchema,
} from '../schemas/chat';
import { ErrorSchema } from '../schemas/common';
import { memoDefinitions } from '../definitions/memo_definitions';
import { Context } from 'hono';
import { searchMemos } from '../lib/tools/memoSearch';
import { createMemo } from '../lib/tools/memoCreate';
import { listMemos } from '../lib/tools/memoList';
import { summarizeMemos } from '../lib/tools/memoSummarize';
import { searchWeb } from '../lib/tools/webSearch';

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
          schema: chatResponseSchema,
        },
      },
      description: 'Geminiが応答しました',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'エラーが発生しました',
    },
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

  let reply: string;
  if (functionCallPart) {
    const { name, args } = functionCallPart;
    reply = await toolHandlers(c, name, args);
  } else {
    reply =
      parts?.map((part) => part.text).join('\n') ??
      '応答を取得できませんでした';
  }
  return c.json({ reply }, 200);
});

const toolHandlers = async (
  c: Context<Env>,
  funcName: string | undefined,
  args: Record<string, unknown> | undefined,
): Promise<string> => {
  if (funcName == 'create_memo') {
    const title = args?.title as string;
    const { data, error } = await createMemo(c, title);
    if (error) {
      console.error('メモ作成エラー:', error);
      return 'メモの作成に失敗しました。';
    }
    return `タイトル: ${data.title}、作成日時: ${data.created_at}`;
  }
  if (funcName == 'search_memo') {
    const query = args?.query as string;
    const { data, error } = await searchMemos(c, query);

    if (error) {
      console.error('メモ検索エラー:', error);
      return 'メモの検索に失敗しました。';
    }
    if (!data || data.length === 0) {
      return '関連するメモは見つかりませんでした。';
    }
    return data
      .map((m: { title: string }) => `- ${m.title}`)
      .join('\n');
  }
  if (funcName == 'get_memo') {
    const limit = args?.limit as number | undefined;
    const { data, error } = await listMemos(c, { limit });

    if (error) {
      console.error('メモ一覧取得エラー:', error);
      return 'メモ一覧の取得に失敗しました。';
    }
    if (!data || data.length === 0) {
      return 'メモはまだ登録されていません。';
    }
    return data
      .map((m: { title: string }) => `- ${m.title}`)
      .join('\n');
  }
  if (funcName == 'summarize_memo') {
    const query = args?.query as string;
    const result = await summarizeMemos(c, query);

    if ('error' in result) {
      console.error('メモ要約エラー:', result.error);
      return 'メモの要約に失敗しました。';
    }
    return result.summary;
  }
  if (funcName == 'web_search') {
    const query = args?.query as string;
    const result = await searchWeb(c, query);

    if ('error' in result) {
      console.error('Web検索エラー:', result.error);
      return 'Web検索に失敗しました。';
    }
    return result.result;
  }
  return '対応していない操作です。';
};
