export const GeminiModel = {
  flash: 'gemini-2.5-flash',
  embedding: 'gemini-embedding-2',
} as const;

export const SupabaseRpc = {
  matchMemos: 'match_memos',
} as const;

export const SupabaseTable = {
  memos: 'memos',
  chats: 'chats',
  messages: 'messages',
  medicalIntakes: 'medical_intakes',
} as const;

export const DEFAULT_MATCH_THRESHOLD = 0.65;

export const MAX_TOOL_CALL_STEPS = 5;
