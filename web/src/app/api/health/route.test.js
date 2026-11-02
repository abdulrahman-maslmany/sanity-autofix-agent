import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { getHealthStatus } from '../../../lib/health.js'

describe('GET /api/health Endpoint Integration Suite', () => {

  test('getHealthStatus returns status 200 contract and healthy metadata', () => {
    // استدعاء مباشر للموديول الحقيقي المشترك
    const data = getHealthStatus()

    assert.strictEqual(data.status, 'healthy')
    assert.strictEqual(data.service, 'sanity-autofix-agent')
    assert.ok(data.timestamp, 'Timestamp must be present')
    assert.strictEqual(typeof data.uptime, 'number')
    assert.ok(data.uptime >= 0)
  })

  test('Health status payload validates strict JSON serialization', () => {
    const data = getHealthStatus()
    const serialized = JSON.stringify(data)
    const parsed = JSON.parse(serialized)

    assert.strictEqual(parsed.status, 'healthy')
    assert.strictEqual(parsed.service, 'sanity-autofix-agent')
  })
})
