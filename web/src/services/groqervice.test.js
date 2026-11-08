import {test, describe} from 'node:test'
import assert from 'node:assert/strict'
import {GroqService} from './groqService.ts'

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

  test('buildSystemPrompt includes troubleshootSteps if provided', () => {
    const prompt = service.buildSystemPrompt({
      userPrompt: 'Rough idle',
      troubleshootSteps: 'Step 1: Inspect vacuum lines.',
    })

    assert.ok(prompt.includes('Verified Repair Guide:'))
    assert.ok(prompt.includes('Step 1: Inspect vacuum lines.'))
  })
})

describe('GroqService - Mocked Isolation Diagnostic Suite', () => {
  test('generateDiagnosis returns diagnostic response without external network calls', async (t) => {
    const service = new GroqService()

    // Mock client.chat.completions.create with t.mock.method
    t.mock.method(service.client.chat.completions, 'create', async (params) => {
      assert.strictEqual(params.model, 'llama-3.3-70b-versatile')
      assert.strictEqual(params.messages[1].content, 'Brake pedal feels spongy')
      return {
        choices: [
          {
            message: {
              content: 'Inspect brake fluid level and bleed brake lines for air.',
            },
          },
        ],
      }
    })

    const result = await service.generateDiagnosis({
      userPrompt: 'Brake pedal feels spongy',
      vehicleMake: 'Honda',
      vehicleModel: 'Civic',
    })

    assert.match(result, /Inspect brake fluid level/)
  })

  test('generateDiagnosis handles empty choices gracefully with fallback message', async (t) => {
    const service = new GroqService()

    t.mock.method(service.client.chat.completions, 'create', async () => ({
      choices: [],
    }))

    const result = await service.generateDiagnosis({
      userPrompt: 'Check alternator',
    })

    assert.strictEqual(result, 'Unable to process diagnostic recommendation at this moment.')
  })

  test('generateDiagnosis catches API errors and throws user-friendly exception', async (t) => {
    const service = new GroqService()

    t.mock.method(service.client.chat.completions, 'create', async () => {
      throw new Error('Groq rate limit reached')
    })

    await assert.rejects(
      async () => {
        await service.generateDiagnosis({userPrompt: 'Check transmission'})
      },
      {
        name: 'Error',
        message: 'Automotive diagnostic service temporarily unavailable.',
      },
    )
  })
})
