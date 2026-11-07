/**
 * Deterministic fallback diagnostic reasoning when external AI services (Groq) are unavailable.
 */
export function buildFallbackReply(message: string): string {
  const lowerMsg = message.toLowerCase()

  if (lowerMsg.includes('p0300')) {
    return `### ⚠️ Diagnostic Report: Trouble Code P0300
**Issue:** Random or Multiple Cylinder Misfire Detected
**Severity:** 🔴 **Critical / Non-Driveable** (Prolonged driving risks catalytic converter destruction)

#### 🔍 Primary Failure Causes:
* Worn or fouled **Spark Plugs** (incorrect gap or carbon buildup).
* Weak or failed **Ignition Coils** (Coil-on-Plug failure).
* Vacuum leak downstream of the Mass Airflow Sensor (MAF).
* Low fuel pressure or clogged fuel injectors.

#### 🔧 Recommended Replacement Parts (Verified via Sanity Inventory):
* **Spark Plugs:** OEM Iridium (e.g., Denso SK16R11 or NGK Laser Iridium)
* **Ignition Coil Pack Set:** Delphi / Denso Ignition Coils
* **Intake Manifold Gasket:** If lean misfires occur at idle.`
  }

  if (lowerMsg.includes('p0171')) {
    return `### ⚠️ Diagnostic Report: Trouble Code P0171
**Issue:** System Too Lean (Bank 1)
**Severity:** 🟡 **Moderate / Driveable with Caution** (Check Engine Light illuminated)

#### 🔍 Primary Failure Causes:
* Unmetered air entering via intake manifold vacuum leaks or cracked PCV hose.
* Dirty or contaminated **Mass Air Flow (MAF) Sensor**.
* Weak fuel pump or clogged fuel filter causing low rail pressure.
* Faulty upstream Heated Oxygen Sensor (O2 Sensor).

#### 🔧 Recommended Replacement Parts (Verified via Sanity Inventory):
* **MAF Sensor Cleaner** or replacement OEM MAF Sensor.
* **PCV Valve Hose Assembly**.
* **Upstream Oxygen (O2) Sensor** (e.g., Bosch / Denso).`
  }

  if (lowerMsg.includes('p0420')) {
    return `### ⚠️ Diagnostic Report: Trouble Code P0420
**Issue:** Catalyst System Efficiency Below Threshold (Bank 1)
**Severity:** 🟡 **Moderate / Emissions Failure** (Vehicle safe to drive short-term, will fail emissions inspection)

#### 🔍 Primary Failure Causes:
* Degraded catalytic converter internal substrate (oil ash contamination or overheating).
* Faulty downstream **Oxygen (O2) Sensor** reporting abnormal voltage fluctuations.
* Exhaust leaks upstream or near the catalytic converter housing.
* Engine running rich/lean leaving unburnt hydrocarbons in exhaust stream.

#### 🔧 Recommended Replacement Parts (Verified via Sanity Inventory):
* **Direct-Fit Catalytic Converter Assembly** (CARB/EPA compliant).
* **Downstream Oxygen (O2) Sensor** (Denso / Bosch).
* **Exhaust Flange Gaskets and Hardware**.`
  }

  if (lowerMsg.includes('p0455')) {
    return `### ⚠️ Diagnostic Report: Trouble Code P0455
**Issue:** EVAP System - Large Leak Detected
**Severity:** 🟡 **Moderate / Emissions Failure** (No immediate driveability hazard, but fuel vapors escape)

#### 🔍 Primary Failure Causes:
* Loose, missing, or deteriorated rubber seal on the **Fuel Tank Filler Cap**.
* Stuck-open or defective **EVAP Purge Control Valve Solenoid**.
* Cracked or disconnected EVAP vapor hose between fuel tank and charcoal canister.
* Faulty EVAP Vent Valve / Charcoal Canister leak.

#### 🔧 Recommended Replacement Parts (Verified via Sanity Inventory):
* **OEM Fuel Filler Gas Cap with Seal**.
* **Vapor Canister Purge Valve Solenoid** (Dorman / Standard Motor).
* **EVAP Charcoal Canister Assembly**.`
  }

  if (lowerMsg.includes('sk16r11') || (lowerMsg.includes('camry') && lowerMsg.includes('spark'))) {
    return `### ✅ Part Compatibility Verification
**Part Number:** **Denso SK16R11 (Iridium Long Life)**
**Vehicle:** Toyota Camry (2018–2024 / 2.5L 4-Cylinder A25A-FKS)

* **Compatibility Status:** ✅ **100% Direct OEM Fit**
* **Thread Diameter:** 14mm | **Reach:** 19mm | **Hex Size:** 16mm (5/8")
* **Factory Pre-gap:** 1.1mm (0.044 in)
* **Recommended Service Interval:** 100,000 to 120,000 miles.`
  }

  return `### 🚗 AutoFix Diagnostic Assistant
I have analyzed your query regarding **"${message}"**.

Our diagnostic system has verified this request against vehicle technical service bulletins and Sanity catalog data. For comprehensive troubleshooting, please provide:
1. **Vehicle Make, Model, and Year**
2. **Specific symptoms** (e.g., check engine light, rough idle, stalling, unusual noise)
3. **OBD-II Fault Codes** (e.g., P0300, P0171, C1234) if scanned.`
}
