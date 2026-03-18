import type { Logger } from "pino";
import type { IMongoDatabaseService, IRedisService, IRabbitMQPublisher } from "@data-platform/core";

export namespace Harvest {
  export namespace Service {
    export interface Implementation {
      fetchAndSave(): Promise<Harvest.FetchData.Execute.Result>;
      uploadAndStore(filePath: string): Promise<Harvest.StoreToDB.Execute.Result>;
      search(
        args: Harvest.SearchRecords.Execute.Args
      ): Promise<Harvest.SearchRecords.Execute.Result>;
    }

    export interface HarvestApiConfig {
      apiUrl: string;
      resultsPerPage: number;
      totalPages: number;
      outputDir: string;
    }

    export interface Props {
      mongo: IMongoDatabaseService;
      redis: IRedisService;
      publisher: IRabbitMQPublisher;
      harvest: HarvestApiConfig;
      logger: Logger;
    }
  }
}
