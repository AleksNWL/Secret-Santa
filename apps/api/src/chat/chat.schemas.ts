import { z } from 'zod';

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1).max(4000),
  clientIdempotencyKey: z.string().trim().min(8).max(128).optional(),
});

export const reportMessageSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type ReportMessageInput = z.infer<typeof reportMessageSchema>;
