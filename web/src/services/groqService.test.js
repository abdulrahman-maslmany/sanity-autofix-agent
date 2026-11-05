import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { GroqService } from './groqService.ts'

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
      partsContext: [
        { _id: 'part-1', name: 'Ceramic Brake Pads', partNumber: 'BP-101', price: 45 },
      ],
    })

    assert.ok(prompt.includes('Ceramic Brake Pads'))
    assert.ok(prompt.includes('BP-101'))
    assert.ok(prompt.includes('$45'))
  })
})
