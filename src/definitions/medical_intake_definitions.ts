import { toJSONSchema } from 'zod';
import { CreateMedicalIntakeSchema } from '../schemas/medicalIntake';

export const medicalIntakeDefinitions = [
  {
    functionDeclarations: [
      {
        name: 'create_medical_intake',
        description: `患者への問診内容を記録する。
問診の会話を通じて、主訴・現病歴・既往歴・服薬情報・アレルギーの情報が聞き取れたら、これらをまとめてこちらを呼び出すこと。
chief_complaintには患者が今日困っていること(短く)、present_illnessには症状の経過や詳細を入れること。
既往歴・服薬情報・アレルギーは、患者が言及しなければ省略してよい。
ユーザーに確認を取り直す必要はない。`,
        parametersJsonSchema: toJSONSchema(
          CreateMedicalIntakeSchema,
        ),
      },
    ],
  },
];
