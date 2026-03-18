export class GenericError extends Error {
  public readonly statusCode = 500;

  constructor(message: string = "An unexpected error occurred") {
    super(message);
    this.name = "GenericError";
    Object.setPrototypeOf(this, GenericError.prototype);
  }
}
