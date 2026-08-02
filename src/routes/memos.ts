import {
  createRoute,
  OpenAPIHono,
  z,
} from '@hono/zod-openapi';
import type { Env } from '../types';
import { getSupabase, getUserId } from '../lib/supabase';
import {
  CreateMemoSchema,
  MemoSchema,
} from '../schemas/memo';
import { ErrorSchema } from '../schemas/common';
import {
  generateEmbedding,
  TaskType,
} from '../lib/embedding';
import { getGeminiClient } from '../lib/gemini';
import {
  GeminiModel,
  SupabaseRpc,
  SupabaseTable,
} from '../lib/constants';

const MemoListSchema = z.object({
  data: z.array(MemoSchema),
  total: z.number().openapi({ example: 100 }),
  page: z.number().openapi({ example: 1 }),
  limit: z.number().openapi({ example: 20 }),
});

const MemoIdParamsSchema = z.object({
  id: z.string().openapi({
    param: { name: 'id', in: 'path' },
    example: 'idhogehoge',
  }),
});

const MemoSearchResultSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      similarity: z.number().openapi({ example: 0.87 }),
    }),
  ),
});

const searchMemoRoute = createRoute({
  method: 'get',
  path: '/memos/search',
  request: {
    query: z.object({
      q: z
        .string()
        .min(1)
        .openapi({ example: '検索ワード' }),
      threshold: z
        .string()
        .optional()
        .openapi({ example: '0.7' }),
      limit: z
        .string()
        .optional()
        .openapi({ example: '10' }),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: MemoSearchResultSchema,
        },
      },
      description: '類似メモ一覧を取得しました',
    },
    400: { description: 'リクエストが不正です' },
    401: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: '認証が必要です',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'エラーが発生しました',
    },
  },
});

const summarizeMemoRoute = createRoute({
  method: 'get',
  path: '/memos/summary',
  request: {
    query: z.object({
      q: z
        .string()
        .min(1)
        .openapi({ example: '検索ワード' }),
      threshold: z
        .string()
        .optional()
        .openapi({ example: '0.7' }),
      limit: z
        .string()
        .optional()
        .openapi({ example: '10' }),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            summary: z.string(),
          }),
        },
      },
      description: '類似メモを要約しました',
    },
    400: { description: 'リクエストが不正です' },
    401: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: '認証が必要です',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'エラーが発生しました',
    },
  },
});

const getMemoRoute = createRoute({
  method: 'get',
  path: '/memos',
  request: {
    query: z.object({
      page: z.string().optional().openapi({ example: '1' }),
      limit: z
        .string()
        .optional()
        .openapi({ example: '20' }),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: MemoListSchema,
        },
      },
      description: 'メモ一覧を取得しました',
    },
    401: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: '認証が必要です',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'エラーが発生しました',
    },
  },
});

const getMemoDetailRoute = createRoute({
  method: 'get',
  path: '/memos/{id}',
  request: {
    params: MemoIdParamsSchema,
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: MemoSchema,
        },
      },
      description: 'メモを取得しました',
    },
    401: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: '認証が必要です',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'エラーが発生しました',
    },
  },
});

const postMemoRoute = createRoute({
  method: 'post',
  path: '/memos',
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateMemoSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: MemoSchema,
        },
      },
      description: 'メモを作成しました',
    },
    400: { description: 'リクエストが不正です' },
    401: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: '認証が必要です',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'エラーが発生しました',
    },
  },
});

const putMemoRoute = createRoute({
  method: 'put',
  path: '/memos/{id}',
  request: {
    params: MemoIdParamsSchema,
    body: {
      content: {
        'application/json': {
          schema: CreateMemoSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: MemoSchema,
        },
      },
      description: 'メモを更新しました',
    },
    400: { description: 'リクエストが不正です' },
    401: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: '認証が必要です',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'エラーが発生しました',
    },
  },
});

const deleteMemoRoute = createRoute({
  method: 'delete',
  path: '/memos/{id}',
  request: {
    params: MemoIdParamsSchema,
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            message: z.string().openapi({ example: '削除しました' }),
          }),
        },
      },
      description: 'メモを削除しました',
    },
    401: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: '認証が必要です',
    },
    404: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'メモが見つかりません',
    },
    500: {
      content: { 'application/json': { schema: ErrorSchema } },
      description: 'エラーが発生しました',
    },
  },
});

export const memosRoute = new OpenAPIHono<Env>();

memosRoute.openapi(searchMemoRoute, async (c) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);
  const { q, threshold, limit } = c.req.valid('query');

  const embedding = await generateEmbedding(
    c,
    q,
    TaskType.RETRIEVAL_QUERY,
  );

  const { data, error } = await supabase.rpc(
    SupabaseRpc.matchMemos,
    {
      query_embedding: embedding,
      match_threshold: Number(threshold ?? '0.7'),
      match_count: Number(limit ?? '10'),
      p_user_id: userId,
    },
  );

  if (error) {
    return c.json({ error: error.message }, 500);
  }
  return c.json({ data: data ?? [] }, 200);
});

memosRoute.openapi(summarizeMemoRoute, async (c) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);
  const { q, threshold, limit } = c.req.valid('query');

  const embedding = await generateEmbedding(
    c,
    q,
    TaskType.RETRIEVAL_QUERY,
  );

  const { data, error } = await supabase.rpc(
    SupabaseRpc.matchMemos,
    {
      query_embedding: embedding,
      match_threshold: Number(threshold ?? '0.7'),
      match_count: Number(limit ?? '10'),
      p_user_id: userId,
    },
  );

  if (error) {
    return c.json({ error: error.message }, 500);
  }
  if (!data || data.length === 0) {
    return c.json(
      { summary: '関連するメモが見つかりませんでした。' },
      200,
    );
  }

  const memoList = data
    .map((m: { title: string }) => `- ${m.title}`)
    .join('\n');
  const prompt = `以下のリストは,
、ユーザーの「${q}」に関連するthreadの投稿内容です。日本語で簡潔に要約してください。\n\n${memoList}`;

  const ai = getGeminiClient(c);
  const interaction = await ai.interactions.create({
    model: GeminiModel.flash,
    input: prompt,
  });

  if (!interaction.output_text) {
    return c.json(
      { error: 'Geminiからの応答がありませんでした' },
      500,
    );
  }

  return c.json({ summary: interaction.output_text }, 200);
});

memosRoute.openapi(getMemoRoute, async (c) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);
  const page = Number(c.req.valid('query').page ?? '1');
  const limit = Number(c.req.valid('query').limit ?? '20');
  const offset = (page - 1) * limit;

  const { data, error, count } = await supabase
    .from(SupabaseTable.memos)
    .select('id, title, user_id, created_at', {
      count: 'exact',
    })
    .eq('user_id', userId)
    .range(offset, offset + limit - 1);

  if (error) {
    return c.json({ error: error.message }, 500);
  }
  return c.json(
    { data: data ?? [], total: count ?? 0, page, limit },
    200,
  );
});

memosRoute.openapi(getMemoDetailRoute, async (c) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);
  const { id } = c.req.valid('param');
  const { data, error } = await supabase
    .from(SupabaseTable.memos)
    .select('id, title, user_id, created_at')
    .eq('id', id)
    .eq('user_id', userId)
    .single();
  if (error) {
    return c.json({ error: error.message }, 500);
  }
  return c.json(data, 200);
});

memosRoute.openapi(postMemoRoute, async (c) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);
  const { title } = c.req.valid('json');
  const embedding = await generateEmbedding(
    c,
    title,
    TaskType.RETRIEVAL_DOCUMENT,
  );
  const { data, error } = await supabase
    .from(SupabaseTable.memos)
    .insert({ title, embedding, user_id: userId })
    .select('id, title, user_id, created_at')
    .single();
  if (error) {
    return c.json({ error: error.message }, 500);
  }
  return c.json(data, 200);
});

// 一時的なAPI
memosRoute.put('/memos/backfill-embeddings', async (c) => {
  const supabase = getSupabase(c);

  const { data: memos, error: selectError } = await supabase
    .from(SupabaseTable.memos)
    .select('id, title');
  console.log('select result:', {
    count: memos?.length,
    selectError,
  });

  let updated = 0;
  for (const memo of memos ?? []) {
    if (!memo.title) continue;
    console.log(
      'generating embedding for:',
      memo.id,
      memo.title,
    );
    let embedding: number[];
    try {
      embedding = await generateEmbedding(
        c,
        memo.title,
        TaskType.RETRIEVAL_DOCUMENT,
      );
      console.log(
        'embedding generated, length:',
        embedding.length
      );
    } catch (e) {
      console.error('embedding error for', memo.id, e);
      continue;
    }
    const { error: updateError } = await supabase
      .from(SupabaseTable.memos)
      .update({ embedding })
      .eq('id', memo.id);
    console.log('update result for', memo.id, ':', {
      updateError,
    });
    if (!updateError) updated++;
  }

  return c.json({ updated });
});

memosRoute.openapi(putMemoRoute, async (c) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);
  const { id } = c.req.valid('param');
  const { title } = c.req.valid('json');
  const { data, error } = await supabase
    .from(SupabaseTable.memos)
    .update({ title })
    .eq('id', id)
    .eq('user_id', userId)
    .select('id, title, user_id, created_at')
    .single();
  if (error) {
    return c.json({ error: error.message }, 500);
  }
  return c.json(data, 200);
});

memosRoute.openapi(deleteMemoRoute, async (c) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);
  const { id } = c.req.valid('param');
  const { data: existing } = await supabase
    .from(SupabaseTable.memos)
    .select('id')
    .eq('id', id)
    .eq('user_id', userId)
    .single();
  if (!existing) {
    return c.json({ error: 'メモが見つかりません' }, 404);
  }
  const { error } = await supabase
    .from(SupabaseTable.memos)
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) {
    return c.json({ error: error.message }, 500);
  }
  return c.json({ message: '削除しました' }, 200);
});
