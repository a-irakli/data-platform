import { LoggerBase, EventLog } from "../..";
import { StoreEventService, GetEventLogsService, GetMetricsService } from "./internal";

export class EventLogService extends LoggerBase implements EventLog.Service.Implementation {
  protected override readonly loggerComponentName = "EventLogService";
  private readonly logger: EventLog.Service.Props["logger"];
  private readonly mongo: EventLog.Service.Props["mongo"];
  private readonly redis: EventLog.Service.Props["redis"];

  constructor(props: EventLog.Service.Props) {
    super();
    this.logger = this._getOrCreateLogger(props.logger);
    this.mongo = props.mongo;
    this.redis = props.redis;
  }

  async storeEvent(args: EventLog.StoreEvent.Execute.Args): Promise<void> {
    const logger = this.logger.child({ method: "storeEvent", eventType: args.eventType });

    logger.info("Starting storeEvent operation");

    const service = new StoreEventService({ mongo: this.mongo, logger });

    await service.execute(args);

    logger.info("storeEvent operation completed");
  }

  async getEventLogs(
    args: EventLog.GetEventLogs.Execute.Args
  ): Promise<EventLog.GetEventLogs.Execute.Result> {
    const logger = this.logger.child({ method: "getEventLogs" });

    logger.info({ filters: args.filters }, "Starting getEventLogs operation");

    const service = new GetEventLogsService({ mongo: this.mongo, logger });

    const result = await service.execute(args);

    logger.info(
      { total: result.total, returned: result.data.length },
      "getEventLogs operation completed"
    );

    return result;
  }

  async getMetrics(
    args: EventLog.GetMetrics.Execute.Args
  ): Promise<EventLog.GetMetrics.Execute.Result> {
    const logger = this.logger.child({ method: "getMetrics", operation: args.operation });

    logger.info("Starting getMetrics operation");

    const service = new GetMetricsService({ redis: this.redis, logger });

    const result = await service.execute(args);

    logger.info({ pointsCount: result.points.length }, "getMetrics operation completed");

    return result;
  }
}
