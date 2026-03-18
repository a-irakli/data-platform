import { EventLogError } from "../../event-log.errors";

export class GetMetricsError extends EventLogError {
  constructor(message: string, statusCode: number = 500) {
    super(message, statusCode);
    this.name = "GetMetricsError";
    Object.setPrototypeOf(this, GetMetricsError.prototype);
  }
}

export class GetMetricsQueryFailedError extends GetMetricsError {
  constructor(operation: string, reason: string) {
    super(`Metrics query failed for operation "${operation}": ${reason}`, 500);
    this.name = "GetMetricsQueryFailedError";
    Object.setPrototypeOf(this, GetMetricsQueryFailedError.prototype);
  }
}
