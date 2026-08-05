import type { Context } from 'hono';
import type { Content } from '@google/genai';
import type { Env } from '../types';
import { getSupabase, getUserId } from './supabase';
import { SupabaseTable } from './constants';

// chat_idが渡されなければ、新しいchatを1件作ってそのidを返す。
// 渡された場合は、そのidをそのまま使う(既存の会話の続きとして扱う)。
export const getOrCreateChat = async (
  c: Context<Env>,
  chatId?: string,
): Promise<string> => {
  if (chatId) {
    return chatId;
  }

  const supabase = getSupabase(c);
  const userId = getUserId(c);

  const { data, error } = await supabase
    .from(SupabaseTable.chats)
    .insert({ user_id: userId })
    .select('id')
    .single();

  if (error || !data) {
    throw new Error('チャットの作成に失敗しました');
  }
  return data.id;
};

// 指定したchatに紐づく過去の発言を、Geminiに渡せるContent[]の形で読み込む。
// (関数呼び出しの途中経過は保存していないので、ここで読み込むのは
//  ユーザーの発言とGeminiの最終回答だけ)
export const loadChatHistory = async (
  c: Context<Env>,
  chatId: string,
): Promise<Content[]> => {
  const supabase = getSupabase(c);
  const { data, error } = await supabase
    .from(SupabaseTable.messages)
    .select('role, content')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true });

  if (error || !data) {
    console.error('会話履歴の読み込みエラー:', error);
    return [];
  }

  return data.map((m: { role: string; content: string }) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));
};

// 1件分の発言(ユーザーの発言、またはGeminiの最終回答)を保存する。
export const saveMessage = async (
  c: Context<Env>,
  chatId: string,
  role: 'user' | 'model',
  content: string,
) => {
  const supabase = getSupabase(c);
  const { error } = await supabase
    .from(SupabaseTable.messages)
    .insert({ chat_id: chatId, role, content });

  if (error) {
    console.error('メッセージ保存エラー:', error);
  }
};
