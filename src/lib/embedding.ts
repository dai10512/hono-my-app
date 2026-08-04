import type { Context } from 'hono';
import type { Env } from '../types';
import { getGeminiClient } from './gemini';
import { GeminiModel } from './constants';
export enum TaskType {
  RETRIEVAL_DOCUMENT = 'RETRIEVAL_DOCUMENT',
  RETRIEVAL_QUERY = 'RETRIEVAL_QUERY',
  SEMANTIC_SIMILARITY = 'SEMANTIC_SIMILARITY',
}

export async function generateEmbedding(
  context: Context<Env>,
  text: string,
  type: TaskType,
): Promise<number[]> {
  const ai = getGeminiClient(context);
  const result = await ai.models.embedContent({
    model: GeminiModel.embedding,
    contents: text,
    config: { taskType: type },
  });
  const values = result.embeddings?.[0]?.values;
  if (!values) {
    throw new Error(
      'Gemini embedding failed: no values returned',
    );
  }
  return values;
}
