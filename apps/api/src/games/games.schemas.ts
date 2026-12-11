import { z } from 'zod';

export const createGameSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(2000).nullable().optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    drawAt: z.string().datetime({ offset: true }),
    giftDeadlineAt: z.string().datetime({ offset: true }),
    exchangeAt: z.string().datetime({ offset: true }),
    budgetType: z.enum(['FIXED', 'RANGE']),
    budgetMin: z.number().nonnegative().optional(),
    budgetMax: z.number().nonnegative().optional(),
    rulesText: z.string().trim().max(4000).nullable().optional(),
    organizerPlays: z.boolean().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.budgetType === 'FIXED' && value.budgetMin === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'budgetMin is required for FIXED',
        path: ['budgetMin'],
      });
    }
    if (value.budgetType === 'RANGE') {
      if (value.budgetMin === undefined || value.budgetMax === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'budgetMin and budgetMax are required for RANGE',
          path: ['budgetMin'],
        });
      }
    }
  });

export const updateGameSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  timezone: z.string().trim().min(1).max(64).optional(),
  drawAt: z.string().datetime({ offset: true }).optional(),
  giftDeadlineAt: z.string().datetime({ offset: true }).optional(),
  exchangeAt: z.string().datetime({ offset: true }).optional(),
  budgetType: z.enum(['FIXED', 'RANGE']).optional(),
  budgetMin: z.number().nonnegative().optional(),
  budgetMax: z.number().nonnegative().optional(),
  rulesText: z.string().trim().max(4000).nullable().optional(),
});

export const joinByCodeSchema = z.object({
  code: z.string().trim().min(4).max(16),
});
