import {
  createRoute,
  OpenAPIHono,
  z,
} from '@hono/zod-openapi';
import type { Content } from '@google/genai';
import type { Env } from '../types';
import { getGeminiClient } from '../lib/gemini';
import {
  GeminiModel,
  MAX_TOOL_CALL_STEPS,
} from '../lib/constants';
import {
  chatRequestSchema,
  chatResponseSchema,
} from '../schemas/chat';
import { ErrorSchema } from '../schemas/common';
import { memoDefinitions } from '../definitions/memo_definitions';
import { medicalIntakeDefinitions } from '../definitions/medical_intake_definitions';
import { Context } from 'hono';
import { searchMemos } from '../lib/tools/memoSearch';
import { createMemo } from '../lib/tools/memoCreate';
import { listMemos } from '../lib/tools/memoList';
import { summarizeMemos } from '../lib/tools/memoSummarize';
import { searchWeb } from '../lib/tools/webSearch';
import { createMedicalIntake } from '../lib/tools/medicalIntakeCreate';
import {
  getOrCreateChat,
  loadChatHistory,
  saveMessage,
} from '../lib/chatHistory';

// POST /chat のリクエスト・レスポンスの型(OpenAPIドキュメント用の定義)。
// 実際の処理は下のchatRoute.openapi(...)の中に書く。
const postGeminiChatRoute = createRoute({
  method: 'post',
  path: '/chat',
  request: {
    body: {
      content: {
        'application/json': {
          schema: chatRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: chatResponseSchema,
        },
      },
      description: 'Geminiが応答しました',
    },
    500: {
      content: {
        'application/json': { schema: ErrorSchema },
      },
      description: 'エラーが発生しました',
    },
  },
});

export const chatRoute = new OpenAPIHono<Env>();

chatRoute.openapi(postGeminiChatRoute, async (c) => {
  const ai = getGeminiClient(c);
  // このリクエストで送られてきた、ユーザーの発言1件だけを受け取る。
  // chat_idが渡されていれば、その会話の続きとして扱う。
  const { text, chat_id } = c.req.valid('json');

  // chat_idが無ければ新しい会話を1件作る。あればそのまま使う。
  const chatId = await getOrCreateChat(c, chat_id);
  // その会話の過去の発言(ユーザーの発言とGeminiの最終回答だけ)を読み込む。
  // 関数呼び出しの途中経過は保存していないので、ここには含まれない。
  const history = await loadChatHistory(c, chatId);

  // Geminiに送る「会話のやり取り一覧」。
  // 過去の履歴 + 今回の発言から始まり、下のループの中で
  // 「Geminiの発言(関数を呼びたい)」→「関数の実行結果」という順にどんどん追加していく。
  const contents: Content[] = [
    ...history,
    { role: 'user', parts: [{ text }] },
  ];

  let reply = '応答を取得できませんでした';

  // Geminiが「もう関数を呼ばなくていい」と判断するまで繰り返す。
  // 無限にループしないよう、最大でもMAX_TOOL_CALL_STEPS回で強制終了する。
  for (let step = 0; step < MAX_TOOL_CALL_STEPS; step++) {
    // これまでのcontents(会話全部)をまるごと渡してGeminiに聞く
    const interaction = await ai.models.generateContent({
      model: GeminiModel.flash,
      contents,
      config: {
        tools: [
          ...memoDefinitions,
          ...medicalIntakeDefinitions,
        ],
        // 1回の依頼で複数の関数を順番に呼んでよい、という方針をここで明示する。
        // これが無いと、Geminiが「検索はできるが保存まではできない」のように
        // 保守的に振る舞い、確認だけして関数を呼ばずに終わることがある。
        systemInstruction:
          'ユーザーの依頼を達成するために必要であれば、複数のツールを順番に呼び出してよい。' +
          '例えば「調べてメモして」のような依頼では、web_searchで調べたあと、続けてcreate_memoで保存するところまで行うこと。' +
          '途中でユーザーに確認を取り直す必要はない。',
      },
    });

    // Geminiの今回の返答(テキストの場合もあれば、関数呼び出しの場合もある)
    const modelContent =
      interaction?.candidates?.[0]?.content;
    const parts = modelContent?.parts;
    // 返答の中に「この関数を呼んで」という指示が含まれているか探す
    const functionCallPart = parts?.find(
      (part) => part.functionCall,
    )?.functionCall;

    if (!functionCallPart) {
      // 関数呼び出しが無い = Geminiが最終的な答え(テキスト)を返してきた
      // ということなので、ループを抜けてこれを返信として確定する
      reply =
        parts?.map((part) => part.text).join('\n') ??
        '応答を取得できませんでした';
      break;
    }

    // 「Geminiがこの関数を呼びたいと言った」という事実自体を、
    // 会話の記録としてcontentsに残しておく(次にGeminiを呼ぶときに必要)
    if (modelContent) {
      contents.push(modelContent);
    }

    // 実際に関数(create_memoやweb_searchなど)を実行する
    const { name, args } = functionCallPart;
    const output = await toolHandlers(c, name, args);

    // 実行結果を「functionResponse」という形でcontentsに追加する。
    // これによってGeminiは次の呼び出しで「さっき頼んだ関数の結果」を見て、
    // 続けて別の関数を呼ぶか、最終回答を作るかを判断できる。
    contents.push({
      role: 'user',
      parts: [
        {
          functionResponse: {
            id: functionCallPart.id,
            name,
            response: { output },
          },
        },
      ],
    });
    // ループの先頭に戻り、増えたcontentsで再度Geminiに聞く
  }
  // contentsの中身をターミナルのログで確認するためのデバッグ出力
  // (thoughtSignatureは長すぎて読みにくいので、表示上は除外する)
  console.log(
    'contents:',
    JSON.stringify(
      contents,
      (key, value) =>
        key === 'thoughtSignature' ? undefined : value,
      2,
    ),
  );
  // 今回のユーザーの発言と、Geminiの最終回答を保存する。
  // (途中の関数呼び出しのやり取りは保存しない、という方針)
  await saveMessage(c, chatId, 'user', text);
  await saveMessage(c, chatId, 'model', reply);

  return c.json({ reply, chat_id: chatId }, 200);
});

// Geminiが「この関数を呼びたい」と言ってきたときに、
// 実際にどの処理を実行するかをここで振り分ける。
// funcNameはmemo_definitions.tsで定義した関数名(create_memoなど)と一致する。
// argsはGeminiが解釈して組み立ててくれた引数(例: { title: "買い物リスト" })。
// 戻り値の文字列は、上のループでfunctionResponseとしてGeminiに送り返される。
const toolHandlers = async (
  c: Context<Env>,
  funcName: string | undefined,
  args: Record<string, unknown> | undefined,
): Promise<string> => {
  // メモを新規作成する
  if (funcName == 'create_memo') {
    const title = args?.title as string;
    const content = args?.content as string | undefined;
    const { data, error } = await createMemo(
      c,
      title,
      content,
    );
    if (error) {
      console.error('メモ作成エラー:', error);
      return 'メモの作成に失敗しました。';
    }
    return `タイトル: ${data.title}、作成日時: ${data.created_at}`;
  }
  // メモをキーワードで検索し、タイトル一覧をそのまま返す
  if (funcName == 'search_memo') {
    const query = args?.query as string;
    const { data, error } = await searchMemos(c, query);

    if (error) {
      console.error('メモ検索エラー:', error);
      return 'メモの検索に失敗しました。';
    }
    if (!data || data.length === 0) {
      return '関連するメモは見つかりませんでした。';
    }
    return data
      .map((m: { title: string }) => `- ${m.title}`)
      .join('\n');
  }
  // 保存済みのメモを新しい順に一覧取得する
  if (funcName == 'get_memo') {
    const limit = args?.limit as number | undefined;
    const { data, error } = await listMemos(c, { limit });

    if (error) {
      console.error('メモ一覧取得エラー:', error);
      return 'メモ一覧の取得に失敗しました。';
    }
    if (!data || data.length === 0) {
      return 'メモはまだ登録されていません。';
    }
    return data
      .map((m: { title: string }) => `- ${m.title}`)
      .join('\n');
  }
  // 検索してヒットしたメモをGeminiに要約させる(search_memoとは別に、もう1回Geminiを呼んでいる)
  if (funcName == 'summarize_memo') {
    const query = args?.query as string;
    const result = await summarizeMemos(c, query);

    if ('error' in result) {
      console.error('メモ要約エラー:', result.error);
      return 'メモの要約に失敗しました。';
    }
    return result.summary;
  }
  // 問診内容(主訴・現病歴など)を記録する
  if (funcName == 'create_medical_intake') {
    const chiefComplaint = args?.chief_complaint as string;
    const presentIllness = args?.present_illness as string;
    const pastMedicalHistory = args?.past_medical_history as
      | string
      | undefined;
    const medications = args?.medications as
      | string
      | undefined;
    const allergies = args?.allergies as string | undefined;
    const { data, error } = await createMedicalIntake(
      c,
      chiefComplaint,
      presentIllness,
      pastMedicalHistory,
      medications,
      allergies,
    );
    if (error) {
      console.error('問診記録エラー:', error);
      return '問診内容の記録に失敗しました。';
    }
    return `主訴: ${data.chief_complaint}、記録日時: ${data.created_at}`;
  }
  // Web検索を行う(メインのGemini呼び出しとは別の、googleSearchツール専用の呼び出し)
  if (funcName == 'web_search') {
    const query = args?.query as string;
    const result = await searchWeb(c, query);

    if ('error' in result) {
      console.error('Web検索エラー:', result.error);
      return 'Web検索に失敗しました。';
    }
    return result.result;
  }
  // どのfuncNameにも一致しなかった場合(基本的には起こらないはずの保険)
  return '対応していない操作です。';
};
