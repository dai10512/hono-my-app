import { toJSONSchema } from 'zod';
import {
  CreateMemoSchema,
  SearchMemoSchema,
  GetMemoSchema,
} from '../schemas/memo';
import { WebSearchSchema } from '../schemas/webSearch';

export const memoDefinitions = [
  {
    functionDeclarations: [
      {
        name: 'create_memo',
        description: `メモを作成する。
「〜をメモして」「〜を保存して」のような依頼のときに使う。
titleには短い見出し(20〜30文字程度)、contentには詳細な内容を入れること。
web_searchで調べた内容を保存したい場合は、titleに短い要約、contentに調べた内容の詳細(手順や情報の本文)を入れてこちらを呼ぶこと。`,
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
      {
        name: 'web_search',
        description: `Web検索を行い、最新の外部情報を調べる。
「〜を調べて」「〜のレシピを教えて」のような、ユーザーが保存しているメモではなく外部の情報を知りたい依頼のときに使う。
「調べてメモして」のように保存も頼まれている場合は、検索結果を確認したあと、続けてcreate_memoを呼んで保存まで行うこと。その際、検索結果の詳細はcreate_memoのcontentに入れ、titleは短い見出しにすること。ユーザーに確認を取り直す必要はない。`,
        parametersJsonSchema: toJSONSchema(
          WebSearchSchema,
        ),
      },
    ],
  },
];
