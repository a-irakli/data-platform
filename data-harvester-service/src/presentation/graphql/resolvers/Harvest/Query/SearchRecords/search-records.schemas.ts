import { z } from "zod";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../../../../../../application/shared/constants";

export const searchRecordsSchema = z.object({
  input: z.object({
    filters: z
      .object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        email: z.string().optional(),
        gender: z.enum(["male", "female"]).optional(),
        nationality: z.string().length(2).toUpperCase().optional(),
        country: z.string().optional(),
      })
      .optional()
      .default({}),
    pagination: z.object({
      page: z.number().int().min(1).default(1),
      limit: z.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
    }),
  }),
});
