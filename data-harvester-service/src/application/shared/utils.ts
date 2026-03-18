import path from "path";
import type { RawApiUser, HarvestedRecord } from "../../domain";
import { HARVEST_FILE_NAME } from "./constants";

export function resolveOutputFilePath(outputDir: string): string {
  return path.join(outputDir, HARVEST_FILE_NAME);
}

export function buildApiPageUrl(baseUrl: string, resultsPerPage: number, page: number): string {
  return `${baseUrl}/?results=${resultsPerPage}&seed=harvest&page=${page}`;
}

export function mapRawUserToRecord(user: RawApiUser): Omit<HarvestedRecord, "_id"> {
  return {
    externalId: user.login.uuid,
    firstName: user.name.first,
    lastName: user.name.last,
    email: user.email,
    gender: user.gender,
    location: {
      country: user.location.country,
      city: user.location.city,
      state: user.location.state,
      postcode: String(user.location.postcode),
    },
    phone: user.phone,
    nationality: user.nat,
    createdAt: new Date(),
  };
}

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function measureExecutionTime(): () => number {
  const start = Date.now();
  return () => Date.now() - start;
}
