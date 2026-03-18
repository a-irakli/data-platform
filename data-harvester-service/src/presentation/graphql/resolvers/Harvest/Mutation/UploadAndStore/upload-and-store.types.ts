import { z } from "zod";
import { uploadAndStoreSchema } from ".";

export type UploadAndStoreArgs = z.infer<typeof uploadAndStoreSchema>;
