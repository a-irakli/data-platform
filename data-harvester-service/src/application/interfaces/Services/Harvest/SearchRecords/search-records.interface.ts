import type { HarvestedRecord } from "../../../../../domain";

declare module "../harvest.interface" {
  export namespace Harvest {
    export namespace SearchRecords {
      export namespace Service {
        export interface Props {
          mongo: Harvest.Service.Props["mongo"];
          redis: Harvest.Service.Props["redis"];
          publisher: Harvest.Service.Props["publisher"];
          logger: Harvest.Service.Props["logger"];
        }
      }

      export namespace Execute {
        export interface Filters {
          firstName?: string;
          lastName?: string;
          email?: string;
          gender?: string;
          nationality?: string;
          country?: string;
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
          data: HarvestedRecord[];
          total: number;
          page: number;
          limit: number;
          hasMore: boolean;
        }
      }
    }
  }
}
