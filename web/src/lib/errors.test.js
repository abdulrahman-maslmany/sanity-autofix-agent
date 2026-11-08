import {test, describe} from 'node:test'
import assert from 'node:assert/strict'
import {AppError, SanityFetchError, GroqApiError, ValidationError} from './errors.ts'

describe('Domain Typed Error Classes Test Suite', () => {
  test('SanityFetchError carries correct code, name, and HTTP 502 status', () => {
    const error = new SanityFetchError('Connection timeout', 'CDN unreachable')

    assert.ok(error instanceof Error)
    assert.ok(error instanceof AppError)
    assert.strictEqual(error.name, 'SanityFetchError')
    assert.strictEqual(error.code, 'SANITY_FETCH_ERROR')
    assert.strictEqual(error.statusCode, 502)
    assert.match(error.message, /Sanity Content Query Failed/)
    assert.match(error.message, /CDN unreachable/)
  })

  test('GroqApiError carries correct code, name, and HTTP 503 status', () => {
    const error = new GroqApiError('Rate limit exceeded', 429)

    assert.ok(error instanceof Error)
    assert.ok(error instanceof AppError)
    assert.strictEqual(error.name, 'GroqApiError')
    assert.strictEqual(error.code, 'GROQ_API_ERROR')
    assert.strictEqual(error.statusCode, 429)
    assert.match(error.message, /Groq Inference Failure/)
  })

  test('ValidationError carries HTTP 422 and metadata dictionary', () => {
    const details = {field: 'message', issue: 'Required'}
    const error = new ValidationError('Invalid input payload', details)

    assert.strictEqual(error.statusCode, 422)
    assert.strictEqual(error.code, 'VALIDATION_ERROR')
    assert.deepStrictEqual(error.validationErrors, details)
  })
})
