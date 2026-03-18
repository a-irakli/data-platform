import type { HarvestedRecord } from "../../../../../domain";

declare module "../harvest.interface" {
  export namespace Harvest {
    export namespace StoreToDB {
      export namespace Service {
        export interface Props {
          mongo: Harvest.Service.Props["mongo"];
          redis: Harvest.Service.Props["redis"];
          publisher: Harvest.Service.Props["publisher"];
          logger: Harvest.Service.Props["logger"];
        }
      }
      export type StreamFileAndBatchInsertArgs = {
        filePath: string;
        logger: Harvest.Service.Props["logger"];
      };

      export type InsertBatchArgs = {
        batch: HarvestedRecord[];
        logger: Harvest.Service.Props["logger"];
      };

      export namespace Execute {
        export interface Result {
          storedCount: number;
          executionTimeMs: number;
        }
      }
    }
  }
}
