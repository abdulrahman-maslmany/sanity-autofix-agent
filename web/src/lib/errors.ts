/**
 * Base domain application error with status code and error category
 */
export class AppError extends Error {
  public readonly code: string
  public readonly statusCode: number

  constructor(message: string, code: string, statusCode = 500) {
    super(message)
    this.name = this.constructor.name
    this.code = code
    this.statusCode = statusCode
    Error.captureStackTrace?.(this, this.constructor)
  }
}

/**
 * Thrown when Sanity Headless CMS queries fail or timeout
 */
export class SanityFetchError extends AppError {
  constructor(message: string, details?: string) {
    super(
      `Sanity Content Query Failed: ${message}${details ? ` (${details})` : ''}`,
      'SANITY_FETCH_ERROR',
      502,
    )
  }
}

/**
 * Thrown when Groq LPU inference requests fail or return rate-limit errors
 */
export class GroqApiError extends AppError {
  constructor(message: string, statusCode = 503) {
    super(`Groq Inference Failure: ${message}`, 'GROQ_API_ERROR', statusCode)
  }
}

/**
 * Thrown when client request payload fails schema validation
 */
export class ValidationError extends AppError {
  public readonly validationErrors?: Record<string, unknown>

  constructor(message: string, validationErrors?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 422)
    this.validationErrors = validationErrors
  }
}
