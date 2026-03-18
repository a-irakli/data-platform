import { z } from "zod";
import { searchRecordsSchema } from ".";

export type SearchRecordsArgs = z.infer<typeof searchRecordsSchema>;
