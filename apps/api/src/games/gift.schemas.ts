import { z } from 'zod';

export const updateGiftSchema = z
  .object({
    giftSelected: z.boolean().optional(),
    giftReady: z.boolean().optional(),
    giftGiven: z.boolean().optional(),
    giftReceived: z.boolean().optional(),
  })
  .refine(
    (value) =>
      value.giftSelected !== undefined ||
      value.giftReady !== undefined ||
      value.giftGiven !== undefined ||
      value.giftReceived !== undefined,
    { message: 'At least one gift flag is required' },
  );

export type UpdateGiftInput = z.infer<typeof updateGiftSchema>;
