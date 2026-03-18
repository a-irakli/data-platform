import type { EventLog as EventLogDomain } from "../../../../../domain";

declare module "../event-log.interface" {
  export namespace EventLog {
    export namespace GetMetrics {
      export namespace Service {
        export interface Props {
          redis: EventLog.Service.Props["redis"];
          logger: EventLog.Service.Props["logger"];
        }
      }

      export namespace Execute {
        export interface Args {
          operation: EventLogDomain["eventType"];
          fromMs: number;
          toMs: number;
        }

        export interface MetricEntry {
          timestamp: number;
          executionTimeMs: number;
        }

        export interface Result {
          operation: EventLogDomain["eventType"];
          points: MetricEntry[];
        }
      }
    }
  }
}
