import type { Filter } from "mongodb";
import { LoggerBase } from "@data-platform/core";
import type { HarvestedRecord } from "../../../../../domain";
import {
  type Harvest,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  REDIS_TS_KEYS,
  measureExecutionTime,
  escapeRegex,
} from "../../../..";
import { SearchQueryFailedError } from ".";

export class SearchRecordsService extends LoggerBase {
  protected override readonly loggerComponentName = "SearchRecordsService";
  private readonly logger: Harvest.SearchRecords.Service.Props["logger"];
  private readonly mongo: Harvest.SearchRecords.Service.Props["mongo"];
  private readonly redis: Harvest.SearchRecords.Service.Props["redis"];
  private readonly publisher: Harvest.SearchRecords.Service.Props["publisher"];

  constructor(props: Harvest.SearchRecords.Service.Props) {
    super();
    this.logger = this._getOrCreateLogger(props.logger);
    this.mongo = props.mongo;
    this.redis = props.redis;
    this.publisher = props.publisher;
  }

  async execute(
    args: Harvest.SearchRecords.Execute.Args
  ): Promise<Harvest.SearchRecords.Execute.Result> {
    const logger = this.logger.child({ method: "execute" });

    const stopTimer = measureExecutionTime();

    const limit = Math.min(args.pagination.limit || DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);

    const page = Math.max(args.pagination.page || 1, 1);

    const skip = (page - 1) * limit;

    logger.info({ filters: args.filters, page, limit }, "Starting search");

    try {
      const query = this._buildQuery(args.filters);

      const collection = this.mongo.getDb().collection<HarvestedRecord>("records");

      const [data, total] = await Promise.all([
        collection.find(query).skip(skip).limit(limit).toArray(),
        collection.countDocuments(query),
      ]);

      const executionTimeMs = stopTimer();

      await this.redis.record(REDIS_TS_KEYS.search, executionTimeMs);

      logger.debug({ total, returned: data.length }, "Search completed");

      await this.publisher.publish({
        eventType: "search",
        executionTimeMs,
        recordCount: data.length,
        metadata: { filters: args.filters, page, limit, total },
        timestamp: new Date().toISOString(),
      });

      logger.info({ total, returned: data.length, executionTimeMs }, "Search completed");

      return { data, total, page, limit, hasMore: skip + data.length < total };
    } catch (err) {
      logger.error(
        {
          err: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        },
        "Search query failed"
      );

      throw new SearchQueryFailedError(String(err));
    }
  }

  private _buildQuery(filters: Harvest.SearchRecords.Execute.Filters): Filter<HarvestedRecord> {
    const query: Filter<HarvestedRecord> = {};

    if (filters.firstName) {
      query.firstName = { $regex: escapeRegex(filters.firstName), $options: "i" };
    }

    if (filters.lastName) {
      query.lastName = { $regex: escapeRegex(filters.lastName), $options: "i" };
    }

    if (filters.email) {
      query.email = { $regex: escapeRegex(filters.email), $options: "i" };
    }

    if (filters.gender) {
      query.gender = filters.gender;
    }

    if (filters.nationality) {
      query.nationality = filters.nationality;
    }

    if (filters.country) {
      query["location.country"] = { $regex: escapeRegex(filters.country), $options: "i" };
    }

    return query;
  }
}
