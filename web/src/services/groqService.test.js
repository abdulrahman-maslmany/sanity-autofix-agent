import {test, describe} from 'node:test'
import assert from 'node:assert/strict'
import {GroqService} from './groqService.ts'
import {GroqApiError} from '../lib/errors.ts'

describe('GroqService - System Prompt Construction Suite', () => {
  const service = new GroqService()

  test('buildSystemPrompt should format vehicle and base mechanic context', () => {
    const prompt = service.buildSystemPrompt({
      userPrompt: 'Engine overheating',
      vehicleMake: 'Toyota',
      vehicleModel: 'Camry',
    })

    assert.ok(prompt.includes('AutoFix AI'))
    assert.ok(prompt.includes('Toyota Camry'))
  })

  test('buildSystemPrompt should append parts recommendations when available', () => {
    const prompt = service.buildSystemPrompt({
      userPrompt: 'Brake squeal',
      partsContext: [{_id: 'part-1', name: 'Ceramic Brake Pads', partNumber: 'BP-101', price: 45}],
    })

    assert.ok(prompt.includes('Ceramic Brake Pads'))
    assert.ok(prompt.includes('BP-101'))
    assert.ok(prompt.includes('$45'))
  })

  test('generateDiagnosis executes successfully with fully isolated OpenAI mock (zero network)', async (t) => {
    const mockService = new GroqService()
    t.mock.method(mockService.client.chat.completions, 'create', async () => ({
      choices: [
        {
          message: {
            content: 'Inspect brake rotor and replace worn ceramic brake pads.',
          },
        },
      ],
    }))

    const diagnosis = await mockService.generateDiagnosis({
      userPrompt: 'Brake grind noise',
      vehicleMake: 'Toyota',
      vehicleModel: 'Camry',
    })

    assert.equal(diagnosis, 'Inspect brake rotor and replace worn ceramic brake pads.')
    assert.equal(mockService.client.chat.completions.create.mock.callCount(), 1)
  })

  test('generateDiagnosis wraps API failures without swallowing errors', async (t) => {
    const mockService = new GroqService()
    t.mock.method(mockService.client.chat.completions, 'create', async () => {
      throw new Error('Groq rate limit or upstream failure')
    })

    await assert.rejects(
      async () => {
        await mockService.generateDiagnosis({
          userPrompt: 'Engine misfire',
        })
      },
      /temporarily unavailable/
    )
    assert.equal(mockService.client.chat.completions.create.mock.callCount(), 1)
  })
})