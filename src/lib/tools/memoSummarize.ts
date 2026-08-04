import type { Context } from 'hono';
import type { Env } from '../../types';
import { searchMemos } from './memoSearch';
import { getGeminiClient } from '../gemini';
import { GeminiModel, SupabaseRpc } from '../constants';
import { getSupabase, getUserId } from '../supabase';
import { generateEmbedding, TaskType } from '../embedding';

// claude codeの失敗作、元のコードを改変させている
export const summarizeMemos = async (
  c: Context<Env>,
  query: string,
  options?: { threshold?: number; limit?: number },
): Promise<{ summary: string } | { error: string }> => {
  const { data, error } = await searchMemos(
    c,
    query,
    options,
  );

  if (error) {
    return { error: error.message };
  }
  if (!data || data.length === 0) {
    return {
      summary: '関連するメモが見つかりませんでした。',
    };
  }

  const memoList = data
    .map((m: { title: string }) => `- ${m.title}`)
    .join('\n');
  const prompt = `以下は、ユーザーの「${query}」に関連するメモのタイトル一覧です。\n\n${memoList}`;

  const ai = getGeminiClient(c);
  const interaction = await ai.interactions.create({
    model: GeminiModel.flash,
    input: prompt,
    system_instruction:
      'あなたはユーザーの個人メモを管理するチャットアシスタントです。回答は常に自然な会話文で、フレンドリーかつ簡潔に、話し言葉で答えてください。箇条書きは使わないでください。',
    generation_config: {
      temperature: 0.3,
    },
  });

  if (!interaction.output_text) {
    return { error: 'Geminiからの応答がありませんでした' };
  }

  return {
    summary: 'summarize_memo：' + interaction.output_text,
  };
};
