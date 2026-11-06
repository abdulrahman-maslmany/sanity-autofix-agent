import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { VinDecoder } from './vinDecoder.js'

describe('Automotive VIN Decoder & Checksum Verification Suite', () => {

  // عينة رقم شاسيه صحيحة رياضياً بنسبة 100% (Mod 11 Checksum = 5)
  const validVinSample = '1HGCR2F85HA000000' // Honda Accord (USA - 2017)

  test('validates correct VIN structure and passes checksum', () => {
    assert.strictEqual(VinDecoder.isValid(validVinSample), true)
  })

  test('rejects VIN with invalid length or prohibited characters (I, O, Q)', () => {
    assert.strictEqual(VinDecoder.isValid('1HGCR2F85HA000'), false) // Too short
    assert.strictEqual(VinDecoder.isValid('1HGCR2F85HA00000I'), false) // Contains prohibited 'I'
    assert.strictEqual(VinDecoder.isValid(null), false)
  })

  test('rejects valid length VIN with corrupted check digit', () => {
    const corruptedVin = '1HGCR2F89HA000000' // Check digit altered to 9
    assert.strictEqual(VinDecoder.isValid(corruptedVin), false)
  })

  test('decodes valid VIN into vehicle metadata correctly', () => {
    const meta = VinDecoder.decode(validVinSample)
    assert.strictEqual(meta.vin, validVinSample)
    assert.strictEqual(meta.region, 'USA')
    assert.strictEqual(meta.modelYear, 2017)
    assert.strictEqual(meta.checkDigitValid, true)
    assert.strictEqual(meta.wmi, '1HG')
  })

  test('decode throws error when invoked with malformed VIN payload', () => {
    assert.throws(() => VinDecoder.decode('INVALID_VIN_STRING'), /checksum verification failure/)
  })
})
