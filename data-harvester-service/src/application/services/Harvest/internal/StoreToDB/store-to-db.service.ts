import fs from "fs";
import readline from "readline";
import { ObjectId, MongoBulkWriteError } from "mongodb";
import { LoggerBase } from "@data-platform/core";
import type { HarvestedRecord } from "../../../../../domain";
import { type Harvest, MONGO_BATCH_SIZE, REDIS_TS_KEYS, measureExecutionTime } from "../../../..";
import { FileNotFoundError, BatchInsertError } from ".";

export class StoreToDBService extends LoggerBase {
  protected override readonly loggerComponentName = "StoreToDBService";
  private readonly logger: Harvest.StoreToDB.Service.Props["logger"];
  private readonly mongo: Harvest.StoreToDB.Service.Props["mongo"];
  private readonly redis: Harvest.StoreToDB.Service.Props["redis"];
  private readonly publisher: Harvest.StoreToDB.Service.Props["publisher"];

  constructor(props: Harvest.StoreToDB.Service.Props) {
    super();

    this.logger = this._getOrCreateLogger(props.logger);
    this.mongo = props.mongo;
    this.redis = props.redis;
    this.publisher = props.publisher;
  }

  async execute(filePath: string): Promise<Harvest.StoreToDB.Execute.Result> {
    const logger = this.logger.child({ method: "execute", filePath });

    const stopTimer = measureExecutionTime();

    logger.info("Starting store-to-db operation");

    try {
      await fs.promises.access(filePath, fs.constants.R_OK);
    } catch (err) {
      logger.error(
        { filePath, err: err instanceof Error ? err.message : String(err) },
        "File not found or not readable"
      );

      throw new FileNotFoundError(filePath);
    }

    const storedCount = await this._streamFileAndBatchInsert({ filePath, logger });

    const executionTimeMs = stopTimer();

    await this.redis.record(REDIS_TS_KEYS.store, executionTimeMs);

    await this.publisher.publish({
      eventType: "store",
      executionTimeMs,
      recordCount: storedCount,
      metadata: { filePath },
      timestamp: new Date().toISOString(),
    });

    logger.info({ storedCount, executionTimeMs }, "Store-to-db completed");

    return { storedCount, executionTimeMs };
  }

  private async _streamFileAndBatchInsert(
    args: Harvest.StoreToDB.StreamFileAndBatchInsertArgs
  ): Promise<number> {
    const { filePath, logger } = args;

    const fileStream = fs.createReadStream(filePath, { encoding: "utf-8" });

    const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

    let batch: HarvestedRecord[] = [];

    let storedCount = 0;

    for await (const line of rl) {
      const trimmed = line.trim();

      if (!trimmed) {
        logger.warn("Skipping empty line");
        continue;
      }

      try {
        const raw = JSON.parse(trimmed) as Omit<HarvestedRecord, "_id">;

        batch.push({ ...raw, _id: new ObjectId() });
      } catch (err) {
        logger.error(
          { err: err instanceof Error ? err.message : String(err), line: trimmed.slice(0, 100) },
          "Invalid JSON in file line"
        );

        throw new BatchInsertError(
          `Invalid JSON in file: ${err instanceof Error ? err.message : String(err)}`
        );
      }

      if (batch.length >= MONGO_BATCH_SIZE) {
        logger.debug({ batchLength: batch.length }, "Inserting batch");

        storedCount += await this._insertBatch({ batch, logger });

        batch = [];
      }
    }

    if (batch.length > 0) {
      logger.debug({ batchLength: batch.length }, "Inserting final batch");

      storedCount += await this._insertBatch({ batch, logger });
    }

    return storedCount;
  }

  private async _insertBatch(args: Harvest.StoreToDB.InsertBatchArgs): Promise<number> {
    const { batch, logger } = args;

    try {
      const result = await this.mongo
        .getDb()
        .collection<HarvestedRecord>("records")
        .insertMany(batch, { ordered: false });

      logger.debug({ inserted: result.insertedCount }, "Batch inserted");

      return result.insertedCount;
    } catch (err) {
      if (err instanceof MongoBulkWriteError && err.code === 11000) {
        logger.warn({ inserted: err.result.insertedCount }, "Batch inserted with duplicate skips");
        return err.result.insertedCount;
      }

      logger.error(
        { err: err instanceof Error ? err.message : String(err), inserted: batch.length },
        "Batch insert failed"
      );

      throw new BatchInsertError(String(err));
    }
  }
}
