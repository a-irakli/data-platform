import type { Filter } from "mongodb";
import type { EventLog as EventLogDomain } from "../../../../../domain";
import { EventLog, LoggerBase, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../../../..";
import { GetEventLogsQueryFailedError } from ".";

export class GetEventLogsService extends LoggerBase {
  protected override readonly loggerComponentName = "GetEventLogsService";
  private readonly logger: EventLog.GetEventLogs.Service.Props["logger"];
  private readonly mongo: EventLog.GetEventLogs.Service.Props["mongo"];

  constructor(props: EventLog.GetEventLogs.Service.Props) {
    super();
    this.logger = this._getOrCreateLogger(props.logger);
    this.mongo = props.mongo;
  }

  async execute(
    args: EventLog.GetEventLogs.Execute.Args
  ): Promise<EventLog.GetEventLogs.Execute.Result> {
    const logger = this.logger.child({ method: "execute" });

    const limit = Math.min(args.pagination.limit || DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);

    const page = Math.max(args.pagination.page || 1, 1);

    const skip = (page - 1) * limit;

    logger.info({ filters: args.filters, page, limit }, "Querying event logs");

    try {
      const query = this._buildQuery(args.filters);

      const collection = this.mongo.getDb().collection<EventLogDomain>("event_logs");

      const [data, total] = await Promise.all([
        collection.find(query).sort({ receivedAt: -1 }).skip(skip).limit(limit).toArray(),
        collection.countDocuments(query),
      ]);

      logger.info({ total, returned: data.length }, "Event logs query completed");

      return { data, total, page, limit, hasMore: skip + data.length < total };
    } catch (err) {
      logger.error(
        {
          err: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        },
        "Event logs query failed"
      );

      throw new GetEventLogsQueryFailedError(String(err));
    }
  }

  private _buildQuery(filters: EventLog.GetEventLogs.Execute.Filters): Filter<EventLogDomain> {
    const query: Filter<EventLogDomain> = {};

    if (filters.eventType) {
      query.eventType = filters.eventType;
    }

    if (filters.fromDate || filters.toDate) {
      query.timestamp = {};

      if (filters.fromDate) {
        query.timestamp.$gte = filters.fromDate;
      }

      if (filters.toDate) {
        query.timestamp.$lte = filters.toDate;
      }
    }

    return query;
  }
}
