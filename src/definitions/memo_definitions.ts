import { toJSONSchema } from 'zod';
import {
  CreateMemoSchema,
  SearchMemoSchema,
  GetMemoSchema,
} from '../schemas/memo';

export const memoDefinitions = [
  {
    functionDeclarations: [
      {
        name: 'create_memo',
        description: 'メモを作成する。',
        parametersJsonSchema: toJSONSchema(
          CreateMemoSchema,
        ),
      },
      {
        name: 'search_memo',
        description:
          'ユーザーが探している内容に関連するメモを検索する。「〜についてのメモある？」のような質問のときに使う。',
        parametersJsonSchema: toJSONSchema(
          SearchMemoSchema,
        ),
      },
      {
        name: 'get_memo',
        description:
          'ユーザーが保存しているメモの一覧を取得する。「メモ一覧見せて」「メモ全部見せて」のような質問のときに使う。',
        parametersJsonSchema: toJSONSchema(GetMemoSchema),
      },
      {
        name: 'summarize_memo',
        description:
          'ユーザーが指定した内容に関連するメモをまとめて要約する。「〜についてまとめて」「〜のメモを要約して」のような質問のときに使う。',
        parametersJsonSchema: toJSONSchema(
          SearchMemoSchema,
        ),
      },
    ],
  },
];
