import { z } from "zod";

export const environmentSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  NODE_ENV: z.enum(["development", "production"]).default("development"),

  DB_USERNAME: z.string().default(""),
  DB_PASSWORD: z.string().default(""),
  DB_CLUSTER: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(27017),
  DB_IS_LOCAL: z.coerce.boolean().default(false),
  DB_NAME: z.string().min(1),

  REDIS_HOST: z.string().min(1),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional(),

  RABBITMQ_URL: z.string().min(1),
  RABBITMQ_EXCHANGE: z.string().min(1),
  RABBITMQ_QUEUE: z.string().min(1),
});

export type EnvironmentSchema = z.infer<typeof environmentSchema>;
