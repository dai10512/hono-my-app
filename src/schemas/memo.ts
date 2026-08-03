import { z } from '@hono/zod-openapi';

export const MemoSchema = z.object({
  id: z.string().openapi({ example: 'idhogehoge' }),
  title: z
    .string()
    .min(1, 'タイトルは必須です')
    .max(100, '100文字以内で入力してください')
    .openapi({ example: 'メモのタイトル' }),
  user_id: z.string().openapi({ example: 'useridhogehoge' }),
  created_at: z.iso
    .datetime()
    .openapi({ example: '2026-06-09T12:01:25Z' }),
});

export const CreateMemoSchema = z.object({
  title: z
    .string()
    .min(1, 'タイトルは必須です')
    .max(100, '100文字以内で入力してください')
    .openapi({ example: 'メモのタイトル' }),
});

export const SearchMemoSchema = z.object({
  query: z.string().min(1).describe('検索したい内容やキーワード'),
});

export const GetMemoSchema = z.object({
  limit: z
    .number()
    .optional()
    .describe('取得する件数(省略時は20件)'),
});