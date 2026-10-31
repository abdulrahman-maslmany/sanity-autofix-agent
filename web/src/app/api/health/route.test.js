import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { GET } from './route.ts'

describe('GET /api/health Endpoint Integration Suite', () => {

  test('GET handler returns status 200 and healthy metadata payload', async () => {
    const response = await GET()
    assert.strictEqual(response.status, 200)

    const data = await response.json()
    assert.strictEqual(data.status, 'healthy')
    assert.strictEqual(data.service, 'sanity-autofix-agent')
    assert.ok(data.timestamp, 'Timestamp must be present')
    assert.strictEqual(typeof data.uptime, 'number')
  })
})
