import { z } from '@hono/zod-openapi';

// 患者の問診情報(保存済みレコード)を表すスキーマ。
// まずは全項目を文字列で持つ、最小構成。
// 必要になったタイミングで、服薬情報などを配列に構造化していく想定。
export const MedicalIntakeSchema = z.object({
  id: z.string().openapi({ example: 'intakeidhogehoge' }),
  patient_id: z.string().openapi({ example: 'patientidhogehoge' }),
  chief_complaint: z
    .string()
    .min(1, '主訴は必須です')
    .max(200, '200文字以内で入力してください')
    .openapi({ example: '3日前から喉が痛い' }),
  present_illness: z
    .string()
    .min(1, '現病歴は必須です')
    .openapi({
      example:
        '3日前に発症し、徐々に痛みが強くなっている。市販薬は未使用。',
    }),
  past_medical_history: z
    .string()
    .nullable()
    .openapi({ example: '5年前に虫垂炎の手術歴あり' }),
  medications: z
    .string()
    .nullable()
    .openapi({ example: '降圧剤(アムロジピン)を毎朝服用' }),
  allergies: z
    .string()
    .nullable()
    .openapi({ example: 'ペニシリンアレルギーあり' }),
  created_at: z.iso
    .datetime()
    .openapi({ example: '2026-08-05T12:01:25Z' }),
});

// 問診を新規作成するときの入力用スキーマ。
// id/created_atはサーバー側で採番、patient_idはログイン中のユーザーから自動取得するので、
// どちらもここには含めない(memo.tsのuser_idと同じ考え方)。
export const CreateMedicalIntakeSchema = z.object({
  chief_complaint: z
    .string()
    .min(1, '主訴は必須です')
    .max(200, '200文字以内で入力してください'),
  present_illness: z
    .string()
    .min(1, '現病歴は必須です')
    .max(2000, '2000文字以内で入力してください'),
  past_medical_history: z
    .string()
    .max(1000, '1000文字以内で入力してください')
    .optional(),
  medications: z
    .string()
    .max(1000, '1000文字以内で入力してください')
    .optional(),
  allergies: z
    .string()
    .max(500, '500文字以内で入力してください')
    .optional(),
});
