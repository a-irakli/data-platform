import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { MongoDatabaseService, RedisService, RabbitMQSubscriber } from "@data-platform/core";
import {
  createLogger,
  createHttpLogger,
  ensureCollectionIndexes,
  isIncomingEvent,
  EventLogService,
} from "./application";
import { type IResolverContext, type IServices, schema } from "./presentation";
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
  logger.info("Redis connected");

  const services: IServices = { mongo, redis };

  const eventLogService = new EventLogService({ mongo, redis, logger });

  const subscriber = new RabbitMQSubscriber({
    url: config.rabbitmq.url,
    exchange: config.rabbitmq.exchange,
    queue: config.rabbitmq.queue,
    logger,
    onMessage: async (event, messageLogger) => {
      if (!isIncomingEvent(event)) {
        messageLogger.warn({ event }, "Received malformed event, skipping");
        return;
      }
      messageLogger.info({ eventType: event.eventType }, "Received event");
      await eventLogService.storeEvent(event);
    },
  });

  await subscriber.connect();
  await subscriber.startListening();
  logger.info("RabbitMQ subscriber started");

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
    logger.info({ port: config.server.port }, "Event Logger Service started");
  });

  const shutdown = async () => {
    logger.info("Shutting down gracefully");
    await server.stop();
    await subscriber.disconnect();
    await redis.disconnect();
    await mongo.disconnect();
    process.exit(0);
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
})();
