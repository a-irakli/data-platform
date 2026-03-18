import type { IResolvers } from "@graphql-tools/utils";
import { z } from "zod";
import { EventLogService, EventLogError, GenericError } from "../../../../../../application";
import type { IResolverContext } from "../../../../context";
import { type GetEventLogsArgs, getEventLogsSchema } from ".";

export const getEventLogsResolver: IResolvers<unknown, IResolverContext> = {
  Query: {
    getEventLogs: async (_root, args: GetEventLogsArgs, { services, logger }) => {
      try {
        const parsed = getEventLogsSchema.parse(args);

        const service = new EventLogService({
          mongo: services.mongo,
          redis: services.redis,
          logger,
        });

        return service.getEventLogs({
          filters: parsed.input.filters ?? {},
          pagination: parsed.input.pagination,
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          throw error;
        }

        if (error instanceof EventLogError) {
          logger.error(
            { err: error.message, statusCode: error.statusCode },
            "Get event logs failed"
          );

          throw error;
        }

        logger.error(
          {
            error,
            err: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
          },
          "Server error during get event logs"
        );

        throw new GenericError();
      }
    },
  },
};
