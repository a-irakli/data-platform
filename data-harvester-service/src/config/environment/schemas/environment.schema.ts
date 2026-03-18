import { z } from "zod";

export const environmentSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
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

  HARVEST_API_URL: z.string().url(),
  HARVEST_API_RESULTS_PER_PAGE: z.coerce.number().int().positive().default(5000),
  HARVEST_API_TOTAL_PAGES: z.coerce.number().int().positive().default(4),
  HARVEST_OUTPUT_DIR: z.string().min(1).default("/tmp/data-platform"),
});

export type EnvironmentSchema = z.infer<typeof environmentSchema>;
