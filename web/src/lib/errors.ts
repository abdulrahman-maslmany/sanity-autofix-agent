export class ApplicationError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode: number) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class ValidationError extends ApplicationError {
  constructor(message: string) {
    super(message, "VALIDATION_ERROR", 422);
  }
}

export class UpstreamServiceError extends ApplicationError {
  constructor(service: string, message: string) {
    super(`${service} service unavailable: ${message}`, "UPSTREAM_ERROR", 502);
  }
}

export class InternalServerError extends ApplicationError {
  constructor(message = "An unexpected server error occurred") {
    super(message, "INTERNAL_ERROR", 500);
  }
}
