import type { IncomingEvent } from "../../../../../domain";

declare module "../event-log.interface" {
  export namespace EventLog {
    export namespace StoreEvent {
      export namespace Service {
        export interface Props {
          mongo: EventLog.Service.Props["mongo"];
          logger: EventLog.Service.Props["logger"];
        }
      }

      export namespace Execute {
        export type Args = IncomingEvent;
      }
    }
  }
}
