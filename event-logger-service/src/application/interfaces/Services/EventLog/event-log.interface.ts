import type { Logger } from "pino";
import type { IMongoDatabaseService, IRedisService } from "@data-platform/core";

export namespace EventLog {
  export namespace Service {
    export interface Implementation {
      storeEvent(args: EventLog.StoreEvent.Execute.Args): Promise<void>;
      getEventLogs(
        args: EventLog.GetEventLogs.Execute.Args
      ): Promise<EventLog.GetEventLogs.Execute.Result>;
      getMetrics(
        args: EventLog.GetMetrics.Execute.Args
      ): Promise<EventLog.GetMetrics.Execute.Result>;
    }

    export interface Props {
      mongo: IMongoDatabaseService;
      redis: IRedisService;
      logger: Logger;
    }
  }
}
