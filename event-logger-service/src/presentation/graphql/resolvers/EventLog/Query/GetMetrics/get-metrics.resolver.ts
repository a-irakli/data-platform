import type { IResolvers } from "@graphql-tools/utils";
import { z } from "zod";
import { EventLogService, EventLogError, GenericError } from "../../../../../../application";
import type { IResolverContext } from "../../../../context";
import { type GetMetricsArgs, getMetricsSchema } from ".";

export const getMetricsResolver: IResolvers<unknown, IResolverContext> = {
  Query: {
    getMetrics: async (_root, args: GetMetricsArgs, { services, logger }) => {
      try {
        const parsed = getMetricsSchema.parse(args);

        const service = new EventLogService({
          mongo: services.mongo,
          redis: services.redis,
          logger,
        });

        return service.getMetrics(parsed.input);
      } catch (error) {
        if (error instanceof z.ZodError) {
          throw error;
        }

        if (error instanceof EventLogError) {
          logger.error({ err: error.message, statusCode: error.statusCode }, "Get metrics failed");

          throw error;
        }

        logger.error(
          {
            error,
            err: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
          },
          "Server error during get metrics"
        );

        throw new GenericError();
      }
    },
  },
};
