export class EventLogError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.name = "EventLogError";
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, EventLogError.prototype);
  }
}
