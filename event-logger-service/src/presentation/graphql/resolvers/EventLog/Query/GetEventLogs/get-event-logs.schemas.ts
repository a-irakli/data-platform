import { z } from "zod";
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  HARVEST_OPERATION_TYPES,
} from "../../../../../../application";

export const getEventLogsSchema = z.object({
  input: z.object({
    filters: z
      .object({
        eventType: z.enum(HARVEST_OPERATION_TYPES).optional(),
        fromDate: z.coerce.date().optional(),
        toDate: z.coerce.date().optional(),
      })
      .optional()
      .default({}),
    pagination: z.object({
      page: z.number().int().min(1).default(1),
      limit: z.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
    }),
  }),
});
