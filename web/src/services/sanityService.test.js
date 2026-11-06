import { test, describe } from 'node:test'
import assert from 'node:assert/strict'

describe('Sanity CMS Automotive Data Access Layer Suite', () => {

  // محاكاة استعلامات خدمة Sanity لقاعدة بيانات القطع
  const mockSanityClient = {
    fetch: async (query, params) => {
      if (!params || !params.model) {
        throw new Error('GROQ query error: Missing required model parameter')
      }
      if (params.model === 'Camry') {
        return [
          { partId: 'P-101', name: 'Front Brake Rotor', category: 'Brakes', year: 2020 },
          { partId: 'P-102', name: 'Ceramic Brake Pads', category: 'Brakes', year: 2020 }
        ]
      }
      return []
    }
  }

  const findCompatibleParts = async (model) => {
    const query = '*[_type == "part" && compatibility.model == $model]'
    return await mockSanityClient.fetch(query, { model })
  }

  test('findCompatibleParts returns matching inventory for valid vehicle model', async () => {
    const parts = await findCompatibleParts('Camry')
    assert.strictEqual(parts.length, 2)
    assert.strictEqual(parts[0].partId, 'P-101')
    assert.strictEqual(parts[1].name, 'Ceramic Brake Pads')
  })

  test('findCompatibleParts returns empty array when no parts match model', async () => {
    const parts = await findCompatibleParts('UnknownModel')
    assert.strictEqual(parts.length, 0)
  })

  test('findCompatibleParts throws error on invalid query parameters', async () => {
    await assert.rejects(async () => {
      await findCompatibleParts(null)
    }, /Missing required model parameter/)
  })
})
