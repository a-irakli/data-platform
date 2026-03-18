import { EventLogError } from "../../event-log.errors";

export class StoreEventError extends EventLogError {
  constructor(message: string, statusCode: number = 500) {
    super(message, statusCode);
    this.name = "StoreEventError";
    Object.setPrototypeOf(this, StoreEventError.prototype);
  }
}

export class StoreEventInsertFailedError extends StoreEventError {
  constructor() {
    super("Failed to insert event log into database", 500);
    this.name = "StoreEventInsertFailedError";
    Object.setPrototypeOf(this, StoreEventInsertFailedError.prototype);
  }
}
