export class HarvestError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.name = "HarvestError";
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, HarvestError.prototype);
  }
}
