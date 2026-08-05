import type { Context } from 'hono';
import type { Env } from '../../types';
import { getSupabase, getUserId } from '../supabase';
import { SupabaseTable } from '../constants';

export const listMemos = async (
  c: Context<Env>,
  options?: { page?: number; limit?: number },
) => {
  const supabase = getSupabase(c);
  const userId = getUserId(c);
  const page = options?.page ?? 1;
  const limit = options?.limit ?? 20;
  const offset = (page - 1) * limit;

  return supabase
    .from(SupabaseTable.memos)
    .select('id, title, content, user_id, created_at', {
      count: 'exact',
    })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
};
