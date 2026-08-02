import { z } from '@hono/zod-openapi';

const UsageSchema = z.object({
  total_tokens: z.number().openapi({ example: 197 }),
  total_input_tokens: z.number().openapi({ example: 8 }),
  total_output_tokens: z.number().openapi({ example: 12 }),
});

const ThoughtStepSchema = z.object({
  type: z.literal('thought'),
  signature: z
    .string()
    .openapi({ example: 'EvEFCu4FAQw...' }),
});

const TextContentSchema = z.object({
  type: z.literal('text'),
  text: z.string().openapi({
    example:
      'AI learns patterns from data, then uses those patterns to make predictions or decisions on new data.',
  }),
});

const ModelOutputStepSchema = z.object({
  type: z.literal('model_output'),
  content: z.array(TextContentSchema),
});

const StepSchema = z.discriminatedUnion('type', [
  ThoughtStepSchema,
  ModelOutputStepSchema,
]);

export const GeminiInteractionSchema = z
  .object({
    id: z
      .string()
      .openapi({ example: 'v1_ChdpQUFvYXI...' }),
    object: z.literal('interaction'),
    model: z
      .string()
      .openapi({ example: 'gemini-3.5-flash' }),
    status: z
      .enum(['completed', 'in_progress', 'failed'])
      .openapi({ example: 'completed' }),
    created: z
      .string()
      .datetime()
      .openapi({ example: '2026-06-09T12:01:25Z' }),
    usage: UsageSchema,
    steps: z.array(StepSchema),
  })
  .openapi('GeminiInteraction');

export const chatRequestSchema = z.object({
  text: z.string().openapi({ example: 'Hello World' }),
});
