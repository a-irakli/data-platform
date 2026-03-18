import { HarvestError } from "../../harvest.errors";

export class FetchDataError extends HarvestError {
  constructor(message: string, statusCode: number = 500) {
    super(message, statusCode);
    this.name = "FetchDataError";
    Object.setPrototypeOf(this, FetchDataError.prototype);
  }
}

export class ApiRequestFailedError extends FetchDataError {
  constructor(status: number, page: number) {
    super(`API request failed with status ${status} on page ${page}`, 502);
    this.name = "ApiRequestFailedError";
    Object.setPrototypeOf(this, ApiRequestFailedError.prototype);
  }
}

export class ApiRateLimitedError extends FetchDataError {
  constructor(page: number) {
    super(`API rate limit exceeded on page ${page}`, 429);
    this.name = "ApiRateLimitedError";
    Object.setPrototypeOf(this, ApiRateLimitedError.prototype);
  }
}

export class ApiResponseMalformedError extends FetchDataError {
  constructor(page: number) {
    super(`Unexpected API response format on page ${page}`, 502);
    this.name = "ApiResponseMalformedError";
    Object.setPrototypeOf(this, ApiResponseMalformedError.prototype);
  }
}

export class ApiEmptyResponseError extends FetchDataError {
  constructor(page: number) {
    super(`API returned empty results on page ${page}. API might be down.`, 502);
    this.name = "ApiEmptyResponseError";
    Object.setPrototypeOf(this, ApiEmptyResponseError.prototype);
  }
}
