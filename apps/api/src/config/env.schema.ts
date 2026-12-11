import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

// Ensure root/.env is available for Nest, Prisma scripts, and tests.
loadEnv({ path: resolve(process.cwd(), '../../.env') });
loadEnv({ path: resolve(process.cwd(), '.env') });
loadEnv({ path: resolve(__dirname, '../../../../.env') });

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  API_PORT: z.coerce.number().int().positive().default(3100),
  API_HOST: z.string().default('0.0.0.0'),
  WEB_ORIGIN: z.string().url(),
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(16),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().default(30),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  YANDEX_CLIENT_ID: z.string().optional().default(''),
  YANDEX_CLIENT_SECRET: z.string().optional().default(''),
  YANDEX_REDIRECT_URI: z.string().optional().default(''),
  /** Public origin of this API (for avatar absolute URLs). Defaults from Yandex redirect. */
  PUBLIC_API_ORIGIN: z.string().optional().default(''),
  /** Relative dir for uploaded files (avatars). */
  UPLOADS_DIR: z.string().optional().default('uploads'),
  /** Local-only bypass. Ignored/forced off when NODE_ENV=production. */
  ENABLE_DEV_AUTH: z
    .enum(['true', 'false'])
    .optional()
    .default('false')
    .transform((v) => v === 'true'),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(raw: NodeJS.ProcessEnv): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }
  return result.data;
}
