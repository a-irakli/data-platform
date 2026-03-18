import { z } from "zod";
import { getMetricsSchema } from ".";

export type GetMetricsArgs = z.infer<typeof getMetricsSchema>;
