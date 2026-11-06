import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { QuoteEngine } from './quoteEngine.js'

describe('Repair Quotation & Billing Engine Suite', () => {

  const sampleParts = [
    { name: 'Ceramic Brake Pads', price: 45.0, quantity: 2, weightLbs: 4.0 }, // $90, 8 lbs
    { name: 'Brake Rotor Pair', price: 110.0, quantity: 1, weightLbs: 22.0 }   // $110, 22 lbs
  ]

  test('calculates accurate parts subtotal, labor, and grand total', () => {
    const quote = QuoteEngine.calculateRepairQuote({
      parts: sampleParts,
      estimatedLaborHours: 2.0, // 2 * $85 = $170
      taxRate: 0.10             // 10% tax
    })

    assert.strictEqual(quote.partsSubtotal, 200.0)
    assert.strictEqual(quote.laborCost, 170.0)
    assert.strictEqual(quote.totalWeightLbs, 30.0)
    assert.strictEqual(quote.shippingCost, 59.99) // Falls into 75 lbs tier
    assert.strictEqual(quote.taxAmount, 37.0)     // ($200 + $170) * 10%
    assert.strictEqual(quote.grandTotal, 466.99)  // $370 + $37 + $59.99
  })

  test('applies percentage promotional discount before tax calculation', () => {
    const quote = QuoteEngine.calculateRepairQuote({
      parts: [{ name: 'Oil Filter', price: 20.0, quantity: 1 }],
      estimatedLaborHours: 1.0,
      hourlyRate: 80.0,
      discountPercent: 10, // 10% off $100 ($20 + $80) = $10 discount
      taxRate: 0.05
    })

    assert.strictEqual(quote.discountAmount, 10.0)
    assert.strictEqual(quote.taxAmount, 4.5) // $90 * 0.05
  })

  test('throws descriptive error on negative labor hours or invalid part price', () => {
    assert.throws(() => {
      QuoteEngine.calculateRepairQuote({ estimatedLaborHours: -1.5 })
    }, /cannot be negative/)

    assert.throws(() => {
      QuoteEngine.calculateRepairQuote({ parts: [{ name: 'Faulty Part', price: -25 }] })
    }, /Invalid price/)
  })
})
