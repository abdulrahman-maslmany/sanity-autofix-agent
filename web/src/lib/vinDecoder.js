/**
 * Vehicle Identification Number (VIN) Standard ISO 3779 Decoder and Verifier
 */
export class VinDecoder {
  static VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/

  static TRANSLITERATION_MAP = {
    A: 1,
    B: 2,
    C: 3,
    D: 4,
    E: 5,
    F: 6,
    G: 7,
    H: 8,
    J: 1,
    K: 2,
    L: 3,
    M: 4,
    N: 5,
    P: 7,
    R: 9,
    S: 2,
    T: 3,
    U: 4,
    V: 5,
    W: 6,
    X: 7,
    Y: 8,
    Z: 9,
  }

  static WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2]

  static WMI_REGIONS = {
    1: 'USA',
    2: 'Canada',
    3: 'Mexico',
    J: 'Japan',
    K: 'South Korea',
    S: 'UK',
    W: 'Germany',
    Z: 'Italy',
  }

  static YEAR_CODES = {
    A: 2010,
    B: 2011,
    C: 2012,
    D: 2013,
    E: 2014,
    F: 2015,
    G: 2016,
    H: 2017,
    J: 2018,
    K: 2019,
    L: 2020,
    M: 2021,
    N: 2022,
    P: 2023,
    R: 2024,
    S: 2025,
    T: 2026,
  }

  static isValid(vin) {
    if (!vin || typeof vin !== 'string') return false
    const sanitized = vin.trim().toUpperCase()
    if (!this.VIN_REGEX.test(sanitized)) return false

    return this.calculateCheckSum(sanitized) === sanitized[8]
  }

  static calculateCheckSum(sanitizedVin) {
    let sum = 0
    for (let i = 0; i < 17; i++) {
      const char = sanitizedVin[i]
      const val = isNaN(char) ? this.TRANSLITERATION_MAP[char] : parseInt(char, 10)
      sum += val * this.WEIGHTS[i]
    }
    const remainder = sum % 11
    return remainder === 10 ? 'X' : String(remainder)
  }

  static decode(vin) {
    if (!this.isValid(vin)) {
      throw new Error(`Invalid VIN format or checksum verification failure: ${vin}`)
    }
    const sanitized = vin.trim().toUpperCase()
    const countryInitial = sanitized[0]
    const yearChar = sanitized[9]

    return {
      vin: sanitized,
      region: this.WMI_REGIONS[countryInitial] || 'Global / Other',
      modelYear: this.YEAR_CODES[yearChar] || 'Unknown Era',
      checkDigitValid: true,
      wmi: sanitized.substring(0, 3),
      vds: sanitized.substring(3, 9),
      vis: sanitized.substring(9, 17),
    }
  }
}
