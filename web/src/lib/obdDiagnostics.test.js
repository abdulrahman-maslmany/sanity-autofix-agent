import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { ObdDiagnostics } from './obdDiagnostics.js'

describe('Automotive OBD-II Trouble Code Diagnostics Suite', () => {

  test('validates correct DTC standard format across Powertrain, Body, Chassis, and Network', () => {
    assert.strictEqual(ObdDiagnostics.isValidCode('P0300'), true)
    assert.strictEqual(ObdDiagnostics.isValidCode('C0035'), true)
    assert.strictEqual(ObdDiagnostics.isValidCode('B0001'), true)
    assert.strictEqual(ObdDiagnostics.isValidCode('u0100'), true) // Case-insensitive
  })

  test('rejects malformed or invalid DTC strings', () => {
    assert.strictEqual(ObdDiagnostics.isValidCode('E0100'), false) // Invalid system prefix
    assert.strictEqual(ObdDiagnostics.isValidCode('P030'), false)  // Too short
    assert.strictEqual(ObdDiagnostics.isValidCode('P03000'), false) // Too long
    assert.strictEqual(ObdDiagnostics.isValidCode(null), false)
  })

  test('diagnoses critical misfire P0300 correctly as non-driveable', () => {
    const report = ObdDiagnostics.diagnoseCode('P0300')
    assert.strictEqual(report.code, 'P0300')
    assert.strictEqual(report.system, 'Powertrain')
    assert.strictEqual(report.severity, 'CRITICAL')
    assert.strictEqual(report.safeToDrive, false)
    assert.strictEqual(report.isGenericSAE, true)
  })

  test('diagnoses chassis wheel speed sensor code with appropriate driveability', () => {
    const report = ObdDiagnostics.diagnoseCode('C0035')
    assert.strictEqual(report.system, 'Chassis')
    assert.strictEqual(report.severity, 'HIGH')
    assert.strictEqual(report.safeToDrive, true)
  })

  test('throws descriptive error on malformed trouble code input', () => {
    assert.throws(() => ObdDiagnostics.diagnoseCode('INVALID'), /trouble code format/)
  })
})
