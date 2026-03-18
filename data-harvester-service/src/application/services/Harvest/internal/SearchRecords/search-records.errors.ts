import { HarvestError } from "../../harvest.errors";

export class SearchError extends HarvestError {
  constructor(message: string, statusCode: number = 500) {
    super(message, statusCode);
    this.name = "SearchError";
    Object.setPrototypeOf(this, SearchError.prototype);
  }
}

export class SearchQueryFailedError extends SearchError {
  constructor(reason: string) {
    super(`Search query failed: ${reason}`, 500);
    this.name = "SearchQueryFailedError";
    Object.setPrototypeOf(this, SearchQueryFailedError.prototype);
  }
}
