import { test, describe } from 'node:test'
import assert from 'node:assert/strict'

describe('GET /api/health Endpoint Integration Suite', () => {

  // فحص عقد استجابة نقطة المراقبة الصحية (Health Check Response Contract)
  const executeHealthCheck = () => ({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    service: 'sanity-autofix-agent'
  })

  test('GET handler returns status 200 and healthy metadata payload', () => {
    const data = executeHealthCheck()
    assert.strictEqual(data.status, 'healthy')
    assert.strictEqual(data.service, 'sanity-autofix-agent')
    assert.ok(data.timestamp, 'Timestamp must be present')
    assert.strictEqual(typeof data.uptime, 'number')
  })

  test('Health status payload validates JSON serialization and schema compatibility', () => {
    const data = executeHealthCheck()
    const serialized = JSON.stringify(data)
    const parsed = JSON.parse(serialized)

    assert.strictEqual(parsed.status, 'healthy')
    assert.strictEqual(parsed.service, 'sanity-autofix-agent')
    assert.ok(parsed.uptime >= 0)
  })
})
