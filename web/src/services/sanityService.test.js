import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { sanityService } from './sanityService.ts'
import { sanityClient } from '../lib/sanity.ts'

describe('SanityService Real Module Test Suite', () => {
  const sampleContext = {
    make: 'Toyota',
    model: 'Camry',
    year: 2020,
    issueDescription: 'Brake squeal',
  }

  test('findCompatibleParts uses parameterized GROQ query without raw interpolation', async (t) => {
    let capturedQuery = ''
    let capturedParams = null

    // Mock sanityClient.fetch to inspect query and parameters
    t.mock.method(sanityClient, 'fetch', async (query, params) => {
      capturedQuery = query
      capturedParams = params
      return []
    })

    await sanityService.findCompatibleParts(sampleContext)

    // Assert that the query contains $model and $make placeholders
    assert.match(capturedQuery, /\$model/)
    assert.match(capturedQuery, /\$make/)

    // Assert that raw context values were NOT interpolated into the query string
    assert.doesNotMatch(capturedQuery, /Camry/i)
    assert.doesNotMatch(capturedQuery, /Toyota/i)

    // Assert parameters were passed correctly in lowercase
    assert.deepStrictEqual(capturedParams, {
      model: 'camry',
      make: 'toyota',
    })
  })

  test('findCompatibleParts returns compatible parts when query succeeds', async (t) => {
    const mockParts = [
      {
        _id: 'part-101',
        name: 'Ceramic Brake Pads',
        partNumber: 'BP-101',
        price: 49.99,
        compatibleVehicles: ['camry'],
      },
      {
        _id: 'part-102',
        name: 'Front Brake Rotor',
        partNumber: 'BR-202',
        price: 89.99,
        compatibleVehicles: ['camry'],
      },
    ]

    t.mock.method(sanityClient, 'fetch', async () => mockParts)

    const parts = await sanityService.findCompatibleParts(sampleContext)

    assert.strictEqual(parts.length, 2)
    assert.strictEqual(parts[0]._id, 'part-101')
    assert.strictEqual(parts[1].name, 'Front Brake Rotor')
  })

  test('findCompatibleParts gracefully returns an empty array when Sanity fetch throws error', async (t) => {
    t.mock.method(sanityClient, 'fetch', async () => {
      throw new Error('Sanity API connection refused')
    })

    const parts = await sanityService.findCompatibleParts(sampleContext)

    assert.ok(Array.isArray(parts))
    assert.strictEqual(parts.length, 0)
  })

  test('getTroubleshootingGuide returns guide content or null on error', async (t) => {
    t.mock.method(sanityClient, 'fetch', async () => 'Step 1: Check brake fluid level.')

    const guide = await sanityService.getTroubleshootingGuide('Toyota', 'Brakes')
    assert.strictEqual(guide, 'Step 1: Check brake fluid level.')

    // Error case fallback
    t.mock.method(sanityClient, 'fetch', async () => {
      throw new Error('Database timeout')
    })

    const failedGuide = await sanityService.getTroubleshootingGuide('Toyota', 'Brakes')
    assert.strictEqual(failedGuide, null)
  })
})
