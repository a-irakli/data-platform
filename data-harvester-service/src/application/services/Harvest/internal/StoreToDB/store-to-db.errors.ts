import { HarvestError } from "../../harvest.errors";

export class StoreToDBError extends HarvestError {
  constructor(message: string, statusCode: number = 500) {
    super(message, statusCode);
    this.name = "StoreToDBError";
    Object.setPrototypeOf(this, StoreToDBError.prototype);
  }
}

export class FileNotFoundError extends StoreToDBError {
  constructor(filePath: string) {
    super(`File not found or not readable: ${filePath}`, 404);
    this.name = "FileNotFoundError";
    Object.setPrototypeOf(this, FileNotFoundError.prototype);
  }
}

export class BatchInsertError extends StoreToDBError {
  constructor(reason: string) {
    super(`Batch insert failed: ${reason}`, 500);
    this.name = "BatchInsertError";
    Object.setPrototypeOf(this, BatchInsertError.prototype);
  }
}
