import { GoogleGenAI } from '@google/genai';
import type { Context } from 'hono';
import type { Env } from '../types';

export const getGeminiClient = (c: Context<Env>) => {
  const apiKey = c.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set');
  }
  return new GoogleGenAI({ apiKey });
};
