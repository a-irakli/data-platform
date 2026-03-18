import { z } from "zod";
import { getEventLogsSchema } from ".";

export type GetEventLogsArgs = z.infer<typeof getEventLogsSchema>;
