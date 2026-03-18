import pino, { type Logger, type LoggerOptions, type SerializedRequest } from "pino";
import { pinoHttp } from "pino-http";
import { v4 as uuidv4 } from "uuid";
import { type PrettyOptions } from "pino-pretty";
import { type IncomingMessage } from "http";

const PINO_PRETTY_OPTIONS: PrettyOptions = {
  colorize: true,
  levelFirst: true,
  translateTime: "SYS:yyyy-mm-dd HH:MM:ss.l",
  ignore: "pid,hostname,req,res,responseTime",
};

const LOGGER_OPTIONS: LoggerOptions = {
  name: process.env.SERVICE_NAME || "core",
  level: process.env.LOG_LEVEL || "info",
  ...(process.env.NODE_ENV !== "production" && {
    transport: {
      target: "pino-pretty",
      options: PINO_PRETTY_OPTIONS,
    },
  }),
  redact: {
    paths: [
      "req.headers.authorization",
      'req.headers["x-api-key"]',
      "req.headers.cookie",
      "req.body.token",
      "req.query.token",
      "body.token",
      "*.password",
      "*.secret",
      "*.apiKey",
    ],
    censor: "[REDACTED]",
  },
};

export const createLogger = () => {
  return pino(LOGGER_OPTIONS);
};

export const createHttpLogger = (baseLogger?: Logger) => {
  const logger = baseLogger ?? createLogger();

  const httpLogger = pinoHttp({
    logger,
    customLogLevel: function (_req, res, err) {
      if (res.statusCode >= 400 && res.statusCode < 500) {
        return "warn";
      } else if (res.statusCode >= 500 || err) {
        return "error";
      } else if (res.statusCode >= 300 && res.statusCode < 400) {
        return "silent";
      }

      return "info";
    },

    genReqId: (req, res) => {
      let finalRequestId: string;

      const candidateId = req.id || req.headers["x-request-id"] || req.headers["x-correlation-id"];

      if (candidateId) {
        finalRequestId = candidateId.toString();
      } else {
        finalRequestId = uuidv4();
      }

      if (!res.headersSent && !res.getHeader("X-Request-Id")) {
        res.setHeader("X-Request-Id", finalRequestId);
      }

      return finalRequestId;
    },

    serializers: {
      req: customRequestSerializer,
      res: pino.stdSerializers.res,
      err: pino.stdSerializers.err,
    },
  });

  return httpLogger;
};

const customRequestSerializer = (req: IncomingMessage): SerializedRequest => {
  const standardSerialization = pino.stdSerializers.req(req);
  const originalUrl = standardSerialization.url;

  if (typeof originalUrl !== "string" || !originalUrl.includes("?")) {
    return standardSerialization;
  }

  try {
    const dummyBase = `http://${req.headers.host || "localhost"}`;
    const parsedUrl = new URL(originalUrl, dummyBase);
    const params: URLSearchParams = parsedUrl.searchParams;

    if (params.has("token")) {
      params.set("token", "[REDACTED_URL_TOKEN]");
    }

    let updatedUrl = parsedUrl.pathname;
    const searchString = params.toString();
    if (searchString) {
      updatedUrl += `?${searchString}`;
    }

    if (parsedUrl.hash) {
      updatedUrl += parsedUrl.hash;
    }

    standardSerialization.url = updatedUrl;
  } catch (error) {
    console.error(error);
    standardSerialization.url = "";
  }

  return standardSerialization;
};
