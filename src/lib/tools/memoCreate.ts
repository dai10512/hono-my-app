import type { Context } from 'hono';
import type { Env } from '../../types';
import { getSupabase, getUserId } from '../supabase';
import { generateEmbedding, TaskType } from '../embedding';
import { SupabaseTable } from '../constants';

export const createMemo = async (
  c: Context<Env>,
  title: string,
  content?: string,
) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);

  // contentがあれば検索精度のためタイトルと一緒に埋め込む
  const embeddingSource = content
    ? `${title}\n${content}`
    : title;
  const embedding = await generateEmbedding(
    c,
    embeddingSource,
    TaskType.RETRIEVAL_DOCUMENT,
  );

  return supabase
    .from(SupabaseTable.memos)
    .insert({ title, content, embedding, user_id: userId })
    .select('id, title, content, user_id, created_at')
    .single();
};
