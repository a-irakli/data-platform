export const MONGO_BATCH_SIZE = 500;

export const REDIS_TS_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

export const REDIS_TS_KEYS = {
  fetch: "harvest:metrics:fetch",
  save: "harvest:metrics:save",
  store: "harvest:metrics:store",
  search: "harvest:metrics:search",
} as const;

export const HARVEST_FILE_NAME = "harvested-records.ndjson";

export const DEFAULT_PAGE_SIZE = 20;

export const MAX_PAGE_SIZE = 100;
