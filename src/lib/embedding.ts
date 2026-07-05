import type { Env } from '../types';
import { Context } from 'hono';

export async function generateEmbedding(
  context: Context<Env>,
  text: string,
//   apiKey: string,
): Promise<number[]> {
  const gemini_api_key = getGeminiAPIKey(context);
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${gemini_api_key}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: { parts: [{ text }] },
      }),
    },
  );
  const data = await response.json() as { embedding?: { values: number[] }; error?: { message: string } };
  console.log('Gemini embedding response:', JSON.stringify(data));
  if (!response.ok || !data.embedding) {
    throw new Error(`Gemini embedding failed: ${data.error?.message ?? response.status}`);
  }
  return data.embedding.values;
}

export function getGeminiAPIKey(context: Context<Env>): string {
  const apiKey = context.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not set in the environment variables',
    );
  }
  return apiKey;
}
