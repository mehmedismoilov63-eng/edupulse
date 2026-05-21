import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().url().optional(),
  REDIS_URL: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().min(32).default('dev-access-secret-min-32-chars-long-aaaaaa'),
  JWT_ACCESS_EXPIRES: z.string().default('15m'),
  JWT_REFRESH_SECRET: z.string().min(32).default('dev-refresh-secret-min-32-chars-long-bbbbb'),
  JWT_REFRESH_EXPIRES: z.string().default('30d'),
  API_PORT: z.coerce.number().int().positive().default(4000),
  API_PREFIX: z.string().default('/api/v1'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('debug'),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

export function loadEnv(env: Record<string, string | undefined> = process.env): AppEnv {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    console.error('❌ Environment variables noto\'g\'ri:', parsed.error.format());
    throw new Error('Invalid environment variables');
  }
  return parsed.data;
}
