import { z } from "zod";

export const uploadAndStoreSchema = z.object({
  filePath: z.string().min(1, "File path is required"),
});
