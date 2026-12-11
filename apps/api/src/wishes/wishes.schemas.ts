import { z } from 'zod';

export const upsertWishesSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  wishes: z.string().trim().max(4000).nullable().optional(),
  antiWishes: z.string().trim().max(4000).nullable().optional(),
});

export const wishlistItemSchema = z.object({
  title: z.string().trim().min(1).max(200),
  url: z.union([z.string().url(), z.literal(''), z.null()]).optional(),
  approximatePrice: z.number().nonnegative().nullable().optional(),
  comment: z.string().trim().max(1000).nullable().optional(),
  priority: z.number().int().min(0).max(100).optional(),
});

export const patchWishlistItemSchema = wishlistItemSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'At least one field is required' },
);
