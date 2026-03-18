import type { IResolvers } from "@graphql-tools/utils";
import { z } from "zod";
import { HarvestService, HarvestError, GenericError } from "../../../../../../application";
import type { IResolverContext } from "../../../../context";
import { type SearchRecordsArgs, searchRecordsSchema } from ".";

export const searchRecordsResolver: IResolvers<unknown, IResolverContext> = {
  Query: {
    searchRecords: async (_root, args: SearchRecordsArgs, { services, logger }) => {
      try {
        const parsed = searchRecordsSchema.parse(args);

        const service = new HarvestService({
          mongo: services.mongo,
          redis: services.redis,
          publisher: services.publisher,
          harvest: services.harvest,
          logger,
        });

        return service.search({
          filters: parsed.input.filters ?? {},
          pagination: parsed.input.pagination,
        });
      } catch (error) {
        if (error instanceof z.ZodError) {
          throw error;
        }

        if (error instanceof HarvestError) {
          logger.error(
            { err: error.message, statusCode: error.statusCode },
            "Search records failed"
          );

          throw error;
        }

        logger.error(
          {
            error,
            err: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
          },
          "Server error during search records"
        );

        throw new GenericError();
      }
    },
  },
};
