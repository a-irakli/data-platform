import fs from "fs";
import { fetch } from "undici";
import type { RawApiResponse } from "../../../../../domain";
import {
  type Harvest,
  buildApiPageUrl,
  mapRawUserToRecord,
  measureExecutionTime,
  resolveOutputFilePath,
  LoggerBase,
  REDIS_TS_KEYS,
} from "../../../..";
import { ApiEmptyResponseError, ApiRateLimitedError, ApiRequestFailedError, ApiResponseMalformedError } from ".";

export class FetchDataService extends LoggerBase {
  protected override readonly loggerComponentName = "FetchDataService";
  private readonly logger: Harvest.FetchData.Service.Props["logger"];
  private readonly redis: Harvest.FetchData.Service.Props["redis"];
  private readonly publisher: Harvest.FetchData.Service.Props["publisher"];
  private readonly harvest: Harvest.FetchData.Service.Props["harvest"];

  constructor(props: Harvest.FetchData.Service.Props) {
    super();
    this.logger = this._getOrCreateLogger(props.logger);
    this.redis = props.redis;
    this.publisher = props.publisher;
    this.harvest = props.harvest;
  }

  async execute(): Promise<Harvest.FetchData.Execute.Result> {
    const logger = this.logger.child({ method: "execute" });
    const stopTimer = measureExecutionTime();

    logger.info(
      { totalPages: this.harvest.totalPages, resultsPerPage: this.harvest.resultsPerPage },
      "Starting fetch operation"
    );

    const filePath = resolveOutputFilePath(this.harvest.outputDir);
    await fs.promises.mkdir(this.harvest.outputDir, { recursive: true });

    const writeStream = fs.createWriteStream(filePath, { flags: "w", encoding: "utf-8" });
    let totalRecords = 0;

    try {
      for (let page = 1; page <= this.harvest.totalPages; page++) {
        const pageLogger = logger.child({ page, totalPages: this.harvest.totalPages });
        pageLogger.info("Fetching page");

        const records = await this._fetchPage(page);
        await this._writeToStream({ stream: writeStream, records });
        totalRecords += records.length;

        pageLogger.info({ totalRecords }, "Page written to file");
      }
    } catch (err) {
      logger.error(
        {
          err: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        },
        "Fetch operation failed"
      );
      throw err;
    } finally {
      await new Promise<void>((resolve, reject) => {
        writeStream.end((err: Error | null) => (err ? reject(err) : resolve()));
      });
    }

    const executionTimeMs = stopTimer();

    await this.redis.record(REDIS_TS_KEYS.fetch, executionTimeMs);
    await this.publisher.publish({
      eventType: "fetch",
      executionTimeMs,
      recordCount: totalRecords,
      metadata: { filePath, totalPages: this.harvest.totalPages },
      timestamp: new Date().toISOString(),
    });

    logger.info({ totalRecords, executionTimeMs, filePath }, "Fetch operation completed");

    return { filePath, totalRecords, executionTimeMs };
  }

  private async _fetchPage(page: number): Promise<Harvest.FetchData.Execute.Records> {
    const url = buildApiPageUrl(this.harvest.apiUrl, this.harvest.resultsPerPage, page);
    const response = await fetch(url);

    if (response.status === 429) {
      throw new ApiRateLimitedError(page);
    }

    if (!response.ok) {
      throw new ApiRequestFailedError(response.status, page);
    }

    const body = (await response.json()) as RawApiResponse;

    if (!body.results || !Array.isArray(body.results)) {
      throw new ApiResponseMalformedError(page);
    }

    if (body.results.length === 0) {
      throw new ApiEmptyResponseError(page);
    }

    return body.results.map(mapRawUserToRecord);
  }

  private _writeToStream(args: Harvest.FetchData.Execute.Args): Promise<void> {
    const { stream, records } = args;

    return new Promise((resolve, reject) => {
      const lines = records.map((r) => JSON.stringify(r)).join("\n") + "\n";
      const canContinue = stream.write(lines);

      if (canContinue) {
        resolve();
      } else {
        stream.once("drain", resolve);
        stream.once("error", reject);
      }
    });
  }
}
