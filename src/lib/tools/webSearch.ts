import type { Context } from 'hono';
import type { Env } from '../../types';
import { getGeminiClient } from '../gemini';
import { GeminiModel } from '../constants';

export const searchWeb = async (
  c: Context<Env>,
  query: string,
): Promise<{ result: string } | { error: string }> => {
  const ai = getGeminiClient(c);
  const response = await ai.models.generateContent({
    model: GeminiModel.flash,
    contents: [
      {
        role: 'user',
        parts: [{ text: query }],
      },
    ],
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const parts = response?.candidates?.[0]?.content?.parts;
  const text = parts
    ?.map((part) => part.text)
    .filter(Boolean)
    .join('\n');

  if (!text) {
    return { error: 'Web検索の結果を取得できませんでした' };
  }

  return { result: text };
};
