export class ApplicationError extends Error {
  constructor(message, code, statusCode) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class ValidationError extends ApplicationError {
  constructor(message) {
    super(message, 'VALIDATION_ERROR', 422);
  }
}

export class UpstreamServiceError extends ApplicationError {
  constructor(service, message) {
    super(`${service} service unavailable: ${message}`, 'UPSTREAM_ERROR', 502);
  }
}

export class InternalServerError extends ApplicationError {
  constructor(message = 'An unexpected server error occurred') {
    super(message, 'INTERNAL_ERROR', 500);
  }
}
