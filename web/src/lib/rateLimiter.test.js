import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { SlidingWindowRateLimiter } from './rateLimiter.js'

describe('Security Sliding Window Rate Limiter Suite', () => {

  test('allows requests within configured capacity limits', () => {
    const limiter = new SlidingWindowRateLimiter({ maxRequests: 3, windowMs: 1000 })

    const res1 = limiter.isAllowed('client-ip-1')
    const res2 = limiter.isAllowed('client-ip-1')

    assert.strictEqual(res1.allowed, true)
    assert.strictEqual(res1.remaining, 2)
    assert.strictEqual(res2.allowed, true)
    assert.strictEqual(res2.remaining, 1)
  })

  test('blocks requests when capacity threshold is exceeded', () => {
    const limiter = new SlidingWindowRateLimiter({ maxRequests: 2, windowMs: 5000 })

    limiter.isAllowed('user-100')
    limiter.isAllowed('user-100')
    const blockedRes = limiter.isAllowed('user-100')

    assert.strictEqual(blockedRes.allowed, false)
    assert.strictEqual(blockedRes.remaining, 0)
    assert.ok(blockedRes.retryAfterMs > 0)
  })

  test('tracks different clients independently without cross-leakage', () => {
    const limiter = new SlidingWindowRateLimiter({ maxRequests: 1, windowMs: 5000 })

    const clientA = limiter.isAllowed('client-A')
    const clientB = limiter.isAllowed('client-B')

    assert.strictEqual(clientA.allowed, true)
    assert.strictEqual(clientB.allowed, true)
  })

  test('resets tracking storage on command', () => {
    const limiter = new SlidingWindowRateLimiter({ maxRequests: 1, windowMs: 5000 })

    limiter.isAllowed('client-reset')
    assert.strictEqual(limiter.isAllowed('client-reset').allowed, false)

    limiter.reset()
    assert.strictEqual(limiter.isAllowed('client-reset').allowed, true)
  })
})
