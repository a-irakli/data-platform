import type { Request, Response } from "express";
import type { Logger } from "pino";
import type { IMongoDatabaseService, IRedisService } from "@data-platform/core";

export interface IServices {
  mongo: IMongoDatabaseService;
  redis: IRedisService;
}

export interface IResolverContext {
  req: Request;
  res: Response;
  services: IServices;
  logger: Logger;
}
