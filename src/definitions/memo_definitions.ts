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
        name: 'get_memo',
        description: `ユーザーが保存しているメモの一覧を取得する。
「メモ一覧見せて」「メモ全部見せて」のような依頼のときに使う。`,
        parametersJsonSchema: toJSONSchema(GetMemoSchema),
      },
      {
        name: 'summarize_memo',
        description: `ユーザーが指定した内容に関連するメモをまとめて要約する。
「〜についてまとめて」「〜のメモを要約して」「〜はどんなものがある」「〜に関するメモってどんなものがある」のような、メモの一覧の結果をまとめて欲しい依頼のときに使う。
単なる検索結果の一覧ではなく、文章としてまとめてほしい場合はこちらを使うこと。`,
        parametersJsonSchema: toJSONSchema(
          SearchMemoSchema,
        ),
      },
      {
        name: 'search_memo',
        description: `ユーザーが探している内容に関連するメモをタイトルの一覧のまま検索する。
「〜についてのメモを一覧で抽出して？」のような依頼のときに使う。
要約や「まとめて」「どんなものがある」と言われた場合は、メモという単語が含まれていてもこちらではなくsummarize_memoを使うこと。`,
        parametersJsonSchema: toJSONSchema(
          SearchMemoSchema,
        ),
      },
    ],
  },
];
