import type { EventLog as EventLogDomain } from "../../../../../domain";

declare module "../event-log.interface" {
  export namespace EventLog {
    export namespace GetEventLogs {
      export namespace Service {
        export interface Props {
          mongo: EventLog.Service.Props["mongo"];
          logger: EventLog.Service.Props["logger"];
        }
      }

      export namespace Execute {
        export interface Filters {
          eventType?: EventLogDomain["eventType"];
          fromDate?: Date;
          toDate?: Date;
        }

        export interface Pagination {
          page: number;
          limit: number;
        }

        export interface Args {
          filters: Filters;
          pagination: Pagination;
        }

        export interface Result {
          data: EventLogDomain[];
          total: number;
          page: number;
          limit: number;
          hasMore: boolean;
        }
      }
    }
  }
}
