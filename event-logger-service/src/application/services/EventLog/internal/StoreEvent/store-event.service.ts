import { ObjectId } from "mongodb";
import type { EventLog as EventLogDomain } from "../../../../../domain";
import { EventLog, LoggerBase } from "../../../..";
import { StoreEventInsertFailedError } from ".";

export class StoreEventService extends LoggerBase {
  protected override readonly loggerComponentName = "StoreEventService";
  private readonly logger: EventLog.StoreEvent.Service.Props["logger"];
  private readonly mongo: EventLog.StoreEvent.Service.Props["mongo"];

  constructor(props: EventLog.StoreEvent.Service.Props) {
    super();
    this.logger = this._getOrCreateLogger(props.logger);
    this.mongo = props.mongo;
  }

  async execute(args: EventLog.StoreEvent.Execute.Args): Promise<void> {
    const logger = this.logger.child({ method: "execute", eventType: args.eventType });

    logger.info("Storing incoming event");

    const document: EventLogDomain = {
      _id: new ObjectId(),
      eventType: args.eventType,
      executionTimeMs: args.executionTimeMs,
      recordCount: args.recordCount,
      metadata: args.metadata,
      timestamp: new Date(args.timestamp),
      receivedAt: new Date(),
    };

    try {
      const result = await this.mongo
        .getDb()
        .collection<EventLogDomain>("event_logs")
        .insertOne(document);

      if (!result.acknowledged) {
        logger.error({ eventType: args.eventType }, "Insert not acknowledged");

        throw new StoreEventInsertFailedError();
      }

      logger.info({ id: result.insertedId.toString() }, "Event stored successfully");
    } catch (err) {
      if (err instanceof StoreEventInsertFailedError) {
        throw err;
      }

      logger.error(
        {
          eventType: args.eventType,
          err: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        },
        "Store event insert failed"
      );

      throw new StoreEventInsertFailedError();
    }
  }
}
