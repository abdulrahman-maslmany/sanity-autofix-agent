import {test, describe} from 'node:test'
import assert from 'node:assert/strict'
import {buildFallbackReply} from './chatFallback.ts'

describe('Chat Fallback Deterministic Reply Unit Tests', () => {
  test('returns P0300 critical misfire diagnostic report when message contains p0300', () => {
    const reply = buildFallbackReply('My car threw trouble code P0300 on OBD scanner')
    assert.match(reply, /Diagnostic Report: Trouble Code P0300/)
    assert.match(reply, /Random or Multiple Cylinder Misfire Detected/)
    assert.match(reply, /Critical \/ Non-Driveable/)
    assert.match(reply, /Denso SK16R11/)
  })

  test('returns P0171 system too lean diagnostic report when message contains p0171', () => {
    const reply = buildFallbackReply('Scanner shows trouble code P0171 lean condition')
    assert.match(reply, /Diagnostic Report: Trouble Code P0171/)
    assert.match(reply, /System Too Lean \(Bank 1\)/)
    assert.match(reply, /Moderate \/ Driveable with Caution/)
    assert.match(reply, /Mass Air Flow \(MAF\) Sensor/)
  })

  test('returns P0420 catalyst efficiency diagnostic report when message contains p0420', () => {
    const reply = buildFallbackReply('OBD code P0420 catalytic converter error')
    assert.match(reply, /Diagnostic Report: Trouble Code P0420/)
    assert.match(reply, /Catalyst System Efficiency Below Threshold/)
    assert.match(reply, /Emissions Failure/)
    assert.match(reply, /Direct-Fit Catalytic Converter/)
  })

  test('returns P0455 EVAP large leak diagnostic report when message contains p0455', () => {
    const reply = buildFallbackReply('Check engine light code P0455 evaporative system leak')
    assert.match(reply, /Diagnostic Report: Trouble Code P0455/)
    assert.match(reply, /EVAP System - Large Leak Detected/)
    assert.match(reply, /Fuel Tank Filler Cap/)
    assert.match(reply, /Purge Valve Solenoid/)
  })

  test('returns SK16R11 part compatibility verification for direct part query', () => {
    const reply = buildFallbackReply('Check compatibility for SK16R11')
    assert.match(reply, /Part Compatibility Verification/)
    assert.match(reply, /Denso SK16R11 \(Iridium Long Life\)/)
    assert.match(reply, /Toyota Camry/)
    assert.match(reply, /100% Direct OEM Fit/)
  })

  test('returns SK16R11 part compatibility verification for Camry spark plug inquiry', () => {
    const reply = buildFallbackReply('I need a spark plug for my Camry')
    assert.match(reply, /Part Compatibility Verification/)
    assert.match(reply, /Toyota Camry/)
  })

  test('returns generic assistant troubleshooting checklist for arbitrary input', () => {
    const reply = buildFallbackReply('Strange rattling sound from suspension')
    assert.match(reply, /AutoFix Diagnostic Assistant/)
    assert.match(reply, /Strange rattling sound from suspension/)
    assert.match(reply, /Vehicle Make, Model, and Year/)
  })
})
