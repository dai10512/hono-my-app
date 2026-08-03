import type { Context } from 'hono';
import type { Env } from '../../types';
import { getSupabase, getUserId } from '../supabase';
import { generateEmbedding, TaskType } from '../embedding';
import { SupabaseTable } from '../constants';

export const createMemo = async (
  c: Context<Env>,
  title: string,
) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);

  const embedding = await generateEmbedding(
    c,
    title,
    TaskType.RETRIEVAL_DOCUMENT,
  );

  return supabase
    .from(SupabaseTable.memos)
    .insert({ title, embedding, user_id: userId })
    .select('id, title, user_id, created_at')
    .single();
};
