import type { IResolvers } from "@graphql-tools/utils";
import { z } from "zod";
import { HarvestService, HarvestError, GenericError } from "../../../../../../application";
import type { IResolverContext } from "../../../../context";
import { type UploadAndStoreArgs, uploadAndStoreSchema } from ".";

export const uploadAndStoreResolver: IResolvers<unknown, IResolverContext> = {
  Mutation: {
    uploadAndStoreRecords: async (_root, args: UploadAndStoreArgs, { services, logger }) => {
      try {
        const parsed = uploadAndStoreSchema.parse(args);

        const service = new HarvestService({
          mongo: services.mongo,
          redis: services.redis,
          publisher: services.publisher,
          harvest: services.harvest,
          logger,
        });

        return service.uploadAndStore(parsed.filePath);
      } catch (error) {
        if (error instanceof z.ZodError) {
          throw error;
        }

        if (error instanceof HarvestError) {
          logger.error(
            { err: error.message, statusCode: error.statusCode },
            "Upload and store failed"
          );

          throw error;
        }

        logger.error(
          {
            error,
            err: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
          },
          "Server error during upload and store"
        );

        throw new GenericError();
      }
    },
  },
};
