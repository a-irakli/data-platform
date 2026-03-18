import { LoggerBase } from "@data-platform/core";
import type { Harvest } from "../..";
import { FetchDataService, StoreToDBService, SearchRecordsService } from "./internal";

export class HarvestService extends LoggerBase implements Harvest.Service.Implementation {
  protected override readonly loggerComponentName = "HarvestService";
  private readonly logger: Harvest.Service.Props["logger"];
  private readonly mongo: Harvest.Service.Props["mongo"];
  private readonly redis: Harvest.Service.Props["redis"];
  private readonly publisher: Harvest.Service.Props["publisher"];
  private readonly harvest: Harvest.Service.Props["harvest"];

  constructor(props: Harvest.Service.Props) {
    super();
    this.logger = this._getOrCreateLogger(props.logger);
    this.mongo = props.mongo;
    this.redis = props.redis;
    this.publisher = props.publisher;
    this.harvest = props.harvest;
  }

  async fetchAndSave(): Promise<Harvest.FetchData.Execute.Result> {
    const logger = this.logger.child({ method: "fetchAndSave" });

    logger.info("Starting fetchAndSave operation");

    const service = new FetchDataService({
      redis: this.redis,
      publisher: this.publisher,
      harvest: this.harvest,
      logger,
    });

    const result = await service.execute();

    logger.info({ result }, "fetchAndSave operation completed");

    return result;
  }

  async uploadAndStore(filePath: string): Promise<Harvest.StoreToDB.Execute.Result> {
    const logger = this.logger.child({ method: "uploadAndStore", filePath });

    logger.info("Starting uploadAndStore operation");

    const service = new StoreToDBService({
      mongo: this.mongo,
      redis: this.redis,
      publisher: this.publisher,
      logger,
    });

    const result = await service.execute(filePath);

    logger.info({ result }, "uploadAndStore operation completed");

    return result;
  }

  async search(
    args: Harvest.SearchRecords.Execute.Args
  ): Promise<Harvest.SearchRecords.Execute.Result> {
    const logger = this.logger.child({ method: "search" });

    logger.info({ filters: args.filters }, "Starting search operation");

    const service = new SearchRecordsService({
      mongo: this.mongo,
      redis: this.redis,
      publisher: this.publisher,
      logger,
    });

    const result = await service.execute(args);

    logger.info(
      { total: result.total, returned: result.data.length },
      "Search operation completed"
    );

    return result;
  }
}
