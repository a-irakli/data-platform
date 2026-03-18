import { EventLogError } from "../../event-log.errors";

export class GetEventLogsError extends EventLogError {
  constructor(message: string, statusCode: number = 500) {
    super(message, statusCode);
    this.name = "GetEventLogsError";
    Object.setPrototypeOf(this, GetEventLogsError.prototype);
  }
}

export class GetEventLogsQueryFailedError extends GetEventLogsError {
  constructor(reason: string) {
    super(`Event logs query failed: ${reason}`, 500);
    this.name = "GetEventLogsQueryFailedError";
    Object.setPrototypeOf(this, GetEventLogsQueryFailedError.prototype);
  }
}
