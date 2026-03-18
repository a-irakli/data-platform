import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { MongoDatabaseService, RedisService, RabbitMQPublisher } from "@data-platform/core";
import {
  createLogger,
  createHttpLogger,
  ensureCollectionIndexes,
  REDIS_TS_KEYS,
  REDIS_TS_RETENTION_MS,
} from "./application";
import { schema, IResolverContext, IServices } from "./presentation";
import { config } from "./config";

const isProduction = config.server.nodeEnv === "production";

const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

const corsOptions: cors.CorsOptions = {
  origin: isProduction ? [] : "*",
  credentials: true,
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

(async () => {
  const logger = createLogger();

  const mongo = new MongoDatabaseService(config.db.mongo);
  await mongo.connect();
  await ensureCollectionIndexes(mongo.getDb());
  logger.info("MongoDB connected");

  const redis = new RedisService(config.redis);
  await redis.connect();

  for (const key of Object.values(REDIS_TS_KEYS)) {
    await redis.ensureKey(key, REDIS_TS_RETENTION_MS);
  }
  logger.info("Redis connected");

  const publisher = new RabbitMQPublisher(config.rabbitmq);
  await publisher.connect();
  logger.info("RabbitMQ connected");

  const services: IServices = {
    mongo,
    redis,
    publisher,
    harvest: config.harvest,
  };

  const server = new ApolloServer<IResolverContext>({
    schema,
    introspection: !isProduction,
  });

  await server.start();

  const app = express();

  app.use(createHttpLogger(logger));
  app.use(helmet({ contentSecurityPolicy: isProduction }));
  app.use(cors(corsOptions));
  app.use(rateLimiter);
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use(
    "/graphql",
    expressMiddleware(server, {
      context: async ({ req, res }) => ({
        req,
        res,
        services,
        logger,
      }),
    })
  );

  app.listen(config.server.port, () => {
    logger.info({ port: config.server.port }, "Data Harvester Service started");
  });

  const shutdown = async () => {
    logger.info("Shutting down gracefully");
    await server.stop();
    await publisher.disconnect();
    await redis.disconnect();
    await mongo.disconnect();
    process.exit(0);
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
})();
