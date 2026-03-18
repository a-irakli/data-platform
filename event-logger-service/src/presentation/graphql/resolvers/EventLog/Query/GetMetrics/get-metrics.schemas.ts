import { z } from "zod";
import { HARVEST_OPERATION_TYPES } from "../../../../../../application";

export const getMetricsSchema = z.object({
  input: z.object({
    operation: z.enum(HARVEST_OPERATION_TYPES),
    fromMs: z.number().nonnegative(),
    toMs: z.number().nonnegative(),
  }),
});
