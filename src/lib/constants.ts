export const GeminiModel = {
  flash: 'gemini-2.5-flash',
  embedding: 'gemini-embedding-2',
} as const;

export const SupabaseRpc = {
  matchMemos: 'match_memos',
} as const;

export const SupabaseTable = {
  memos: 'memos',
} as const;

export const DEFAULT_MATCH_THRESHOLD = 0.65;
