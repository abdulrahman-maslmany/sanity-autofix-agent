import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { getHealthData } from './route.ts'

describe('GET /api/health Endpoint Integration Suite', () => {

  test('getHealthData returns status 200 contract and healthy metadata', () => {
    // استدعاء مباشر لدالة الإنتاج الحقيقية المصدرة من route.ts
    const data = getHealthData()

    assert.strictEqual(data.status, 'healthy')
    assert.strictEqual(data.service, 'sanity-autofix-agent')
    assert.ok(data.timestamp, 'Timestamp must be present')
    assert.strictEqual(typeof data.uptime, 'number')
    assert.ok(data.uptime >= 0)
  })

  test('getHealthData payload validates strict JSON serialization', () => {
    const data = getHealthData()
    const serialized = JSON.stringify(data)
    const parsed = JSON.parse(serialized)

    assert.strictEqual(parsed.status, 'healthy')
    assert.strictEqual(parsed.service, 'sanity-autofix-agent')
  })
})
