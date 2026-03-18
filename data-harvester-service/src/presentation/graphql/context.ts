import type { Request, Response } from "express";
import type { Logger } from "pino";
import type { IMongoDatabaseService, IRedisService, IRabbitMQPublisher } from "@data-platform/core";

export interface IServices {
  mongo: IMongoDatabaseService;
  redis: IRedisService;
  publisher: IRabbitMQPublisher;
  harvest: {
    apiUrl: string;
    resultsPerPage: number;
    totalPages: number;
    outputDir: string;
  };
}

export interface IResolverContext {
  req: Request;
  res: Response;
  services: IServices;
  logger: Logger;
}
