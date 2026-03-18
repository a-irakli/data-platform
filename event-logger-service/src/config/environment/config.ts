import { environmentSchema } from "./schemas/environment.schema";
import { handleEnvironmentValidationError } from "./config.utils";
import type { AppConfig } from "./config.types";

const parsed = environmentSchema.safeParse(process.env);

if (!parsed.success) {
  handleEnvironmentValidationError(parsed.error);
}

const env = parsed.data;

export const config: AppConfig = {
  server: {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
  },
  db: {
    mongo: {
      username: env.DB_USERNAME,
      password: env.DB_PASSWORD,
      cluster: env.DB_CLUSTER,
      port: env.DB_PORT,
      isLocal: env.DB_IS_LOCAL,
      dbName: env.DB_NAME,
    },
  },
  redis: {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
  },
  rabbitmq: {
    url: env.RABBITMQ_URL,
    exchange: env.RABBITMQ_EXCHANGE,
    queue: env.RABBITMQ_QUEUE,
  },
};
