import type { Context } from 'hono';
import type { Env } from '../../types';
import { searchMemos } from './memoSearch';
import { getGeminiClient } from '../gemini';
import { GeminiModel } from '../constants';

export const summarizeMemos = async (
  c: Context<Env>,
  query: string,
  options?: { threshold?: number; limit?: number },
): Promise<{ summary: string } | { error: string }> => {
  const { data, error } = await searchMemos(c, query, options);

  if (error) {
    return { error: error.message };
  }
  if (!data || data.length === 0) {
    return { summary: '関連するメモが見つかりませんでした。' };
  }

  const memoList = data
    .map((m: { title: string }) => `- ${m.title}`)
    .join('\n');
  const prompt = `以下のリストは、ユーザーの「${query}」に関連するメモのタイトル一覧です。日本語で簡潔に要約してください。\n\n${memoList}`;

  const ai = getGeminiClient(c);
  const interaction = await ai.interactions.create({
    model: GeminiModel.flash,
    input: prompt,
  });

  if (!interaction.output_text) {
    return { error: 'Geminiからの応答がありませんでした' };
  }

  return { summary: interaction.output_text };
};
