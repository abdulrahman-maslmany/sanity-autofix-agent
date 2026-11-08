import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { getSystemMetrics, GET } from './route.js';

describe('System Performance Metrics & Telemetry Suite', () => {
  test('getSystemMetrics returns structured memory, uptime, and performance telemetry', () => {
    const metrics = getSystemMetrics();

    // 1. Verify uptime and ISO timestamp
    assert.strictEqual(typeof metrics.uptimeSeconds, 'number');
    assert.ok(metrics.uptimeSeconds >= 0);
    assert.ok(!isNaN(Date.parse(metrics.timestamp)), 'Timestamp must be valid ISO format');

    // 2. Verify system memory allocations
    assert.strictEqual(typeof metrics.system.heapTotalMB, 'number');
    assert.strictEqual(typeof metrics.system.heapUsedMB, 'number');
    assert.strictEqual(typeof metrics.system.rssMB, 'number');
    assert.ok(metrics.system.heapTotalMB > 0);
    assert.ok(metrics.system.rssMB > 0);

    // 3. Verify performance status targets
    assert.strictEqual(metrics.performance.status, 'OPTIMAL');
    assert.strictEqual(metrics.performance.latencyTargetMs, 250);
  });

  test('GET /api/metrics returns HTTP 200 with valid JSON response payload', async () => {
    const response = await GET();

    assert.strictEqual(response.status, 200);

    const payload = await response.json();
    assert.ok(payload.system);
    assert.strictEqual(payload.performance.status, 'OPTIMAL');
    assert.strictEqual(typeof payload.uptimeSeconds, 'number');
  });
});
