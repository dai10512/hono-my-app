import { zodToJsonSchema } from 'zod-to-json-schema';
import { z } from 'zod/v3';

const CreateMemoSchema = z.object({
  title: z.string().min(1).max(100),
});

export const memoDefinitions = [
  {
    functionDeclarations: [
      {
        name: 'create_memo',
        description: 'This is the first tool.',
        parametersJsonSchema: zodToJsonSchema(CreateMemoSchema),
      },
    ],
  },
];
