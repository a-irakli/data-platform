import { EventLog, LoggerBase } from "../../../..";
import { GetMetricsQueryFailedError } from ".";

export class GetMetricsService extends LoggerBase {
  protected override readonly loggerComponentName = "GetMetricsService";
  private readonly logger: EventLog.GetMetrics.Service.Props["logger"];
  private readonly redis: EventLog.GetMetrics.Service.Props["redis"];

  constructor(props: EventLog.GetMetrics.Service.Props) {
    super();
    this.logger = this._getOrCreateLogger(props.logger);
    this.redis = props.redis;
  }

  async execute(
    args: EventLog.GetMetrics.Execute.Args
  ): Promise<EventLog.GetMetrics.Execute.Result> {
    const logger = this.logger.child({ method: "execute", operation: args.operation });

    logger.info({ fromMs: args.fromMs, toMs: args.toMs }, "Querying metrics");

    try {
      const points = await this.redis.query(
        `harvest:metrics:${args.operation}`,
        args.fromMs,
        args.toMs
      );

      logger.info({ pointsCount: points.length }, "Metrics query completed");

      return {
        operation: args.operation,
        points: points.map((p) => ({ timestamp: p.timestamp, executionTimeMs: p.value })),
      };
    } catch (err) {
      logger.error(
        {
          operation: args.operation,
          err: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        },
        "Metrics query failed"
      );

      throw new GetMetricsQueryFailedError(args.operation, String(err));
    }
  }
}
