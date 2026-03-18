import type fs from "fs";
import type { mapRawUserToRecord } from "../../../../shared";

declare module "../harvest.interface" {
  export namespace Harvest {
    export namespace FetchData {
      export namespace Service {
        export interface Props {
          redis: Harvest.Service.Props["redis"];
          publisher: Harvest.Service.Props["publisher"];
          harvest: Harvest.Service.HarvestApiConfig;
          logger: Harvest.Service.Props["logger"];
        }
      }

      export namespace Execute {
        export type Records = ReturnType<typeof mapRawUserToRecord>[];

        export interface Args {
          stream: fs.WriteStream;
          records: ReturnType<typeof mapRawUserToRecord>[];
        }

        export interface Result {
          filePath: string;
          totalRecords: number;
          executionTimeMs: number;
        }
      }
    }
  }
}
