import type { Context } from 'hono';
import type { Env } from '../../types';
import { getSupabase, getUserId } from '../supabase';
import { generateEmbedding, TaskType } from '../embedding';
import {
  SupabaseRpc,
  DEFAULT_MATCH_THRESHOLD,
} from '../constants';

export const searchMemos = async (
  c: Context<Env>,
  query: string,
  options?: { threshold?: number; limit?: number },
) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);

  const embedding = await generateEmbedding(
    c,
    query,
    TaskType.RETRIEVAL_QUERY,
  );

  return supabase.rpc(SupabaseRpc.matchMemos, {
    query_embedding: embedding,
    match_threshold:
      options?.threshold ?? DEFAULT_MATCH_THRESHOLD,
    match_count: options?.limit ?? 10,
    p_user_id: userId,
  });
};
