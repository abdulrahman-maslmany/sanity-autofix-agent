/**
 * Standard OBD-II (SAE J2019 / ISO 15031-6) Diagnostic Trouble Code (DTC) Engine
 */
export class ObdDiagnostics {
  static DTC_REGEX = /^[PCBU][0-3][0-9A-F]{3}$/i

  static SYSTEM_CATEGORIES = {
    P: {name: 'Powertrain', description: 'Engine, transmission, and associated emissions systems'},
    C: {name: 'Chassis', description: 'Braking, steering, and suspension dynamics'},
    B: {
      name: 'Body',
      description: 'Safety restraint systems, airbags, air conditioning, and lighting',
    },
    U: {name: 'Network', description: 'ECU communication, CAN-bus integration, and wiring faults'},
  }

  static KNOWN_CRITICAL_CODES = {
    P0300: {
      symptom: 'Random / Multiple Cylinder Misfire Detected',
      severity: 'CRITICAL',
      driveable: false,
    },
    P0420: {
      symptom: 'Catalyst System Efficiency Below Threshold (Bank 1)',
      severity: 'MODERATE',
      driveable: true,
    },
    P0171: {symptom: 'System Too Lean (Bank 1)', severity: 'MODERATE', driveable: true},
    P0115: {
      symptom: 'Engine Coolant Temperature Circuit Malfunction',
      severity: 'HIGH',
      driveable: false,
    },
    C0035: {
      symptom: 'Left Front Wheel Speed Sensor Malfunction',
      severity: 'HIGH',
      driveable: true,
    },
    B0001: {
      symptom: 'Driver Frontal Stage 1 Deployment Control',
      severity: 'CRITICAL',
      driveable: false,
    },
    U0100: {
      symptom: 'Lost Communication With ECM / PCM Module',
      severity: 'CRITICAL',
      driveable: false,
    },
  }

  static isValidCode(dtc) {
    if (!dtc || typeof dtc !== 'string') return false
    return this.DTC_REGEX.test(dtc.trim())
  }

  static diagnoseCode(dtc) {
    if (!this.isValidCode(dtc)) {
      throw new Error(`Invalid standard OBD-II trouble code format: ${dtc}`)
    }

    const code = dtc.trim().toUpperCase()
    const prefix = code[0]
    const system = this.SYSTEM_CATEGORIES[prefix]
    const isStandardGeneric = code[1] === '0' || code[1] === '2'
    const knownFault = this.KNOWN_CRITICAL_CODES[code]

    return {
      code,
      system: system.name,
      systemDescription: system.description,
      isGenericSAE: isStandardGeneric,
      severity: knownFault ? knownFault.severity : 'LOW',
      symptom: knownFault ? knownFault.symptom : 'Generic Manufacturer Subsystem Anomaly',
      safeToDrive: knownFault ? knownFault.driveable : true,
    }
  }
}
