import type { IResolvers } from "@graphql-tools/utils";
import { HarvestService, HarvestError, GenericError } from "../../../../../../application";
import type { IResolverContext } from "../../../../context";

export const fetchAndSaveResolver: IResolvers<unknown, IResolverContext> = {
  Mutation: {
    fetchAndSaveRecords: async (_root, _args, { services, logger }) => {
      try {
        const service = new HarvestService({
          mongo: services.mongo,
          redis: services.redis,
          publisher: services.publisher,
          harvest: services.harvest,
          logger,
        });

        return service.fetchAndSave();
      } catch (error) {
        if (error instanceof HarvestError) {
          logger.error(
            { err: error.message, statusCode: error.statusCode },
            "Fetch and save failed"
          );

          throw error;
        }

        logger.error(
          {
            error,
            err: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
          },
          "Server error during fetch and save"
        );

        throw new GenericError();
      }
    },
  },
};
