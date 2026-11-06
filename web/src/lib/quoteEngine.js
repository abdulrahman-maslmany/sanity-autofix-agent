/**
 * Automotive Repair Quotation & Labor Estimation Engine
 */
export class QuoteEngine {
  static DEFAULT_HOURLY_LABOR_RATE = 85.0 // $85 per hour
  static DEFAULT_SALES_TAX_RATE = 0.08    // 8% tax

  static SHIPPING_TIERS = [
    { maxWeightLbs: 5, basePrice: 9.99 },
    { maxWeightLbs: 25, basePrice: 24.99 },
    { maxWeightLbs: 75, basePrice: 59.99 },
    { maxWeightLbs: Infinity, basePrice: 129.99 } // Freight
  ]

  static calculateRepairQuote({
    parts = [],
    estimatedLaborHours = 1.0,
    hourlyRate = QuoteEngine.DEFAULT_HOURLY_LABOR_RATE,
    taxRate = QuoteEngine.DEFAULT_SALES_TAX_RATE,
    discountPercent = 0
  }) {
    if (estimatedLaborHours < 0) throw new Error('Labor hours cannot be negative')
    if (hourlyRate < 0) throw new Error('Labor rate cannot be negative')

    const partsSubtotal = parts.reduce((sum, part) => {
      if (typeof part.price !== 'number' || part.price < 0) {
        throw new Error(`Invalid price for part: ${part.name || 'Unnamed'}`)
      }
      const qty = part.quantity || 1
      return sum + (part.price * qty)
    }, 0)

    const laborCost = estimatedLaborHours * hourlyRate
    const rawSubtotal = partsSubtotal + laborCost

    const discountAmount = rawSubtotal * (Math.min(100, Math.max(0, discountPercent)) / 100)
    const discountedSubtotal = rawSubtotal - discountAmount

    const taxAmount = discountedSubtotal * taxRate
    const totalWeight = parts.reduce((w, p) => w + ((p.weightLbs || 2.0) * (p.quantity || 1)), 0)

    const shippingTier = this.SHIPPING_TIERS.find(t => totalWeight <= t.maxWeightLbs)
    const shippingCost = shippingTier ? shippingTier.basePrice : 14.99

    const grandTotal = discountedSubtotal + taxAmount + shippingCost

    return {
      partsSubtotal: Number(partsSubtotal.toFixed(2)),
      laborCost: Number(laborCost.toFixed(2)),
      discountAmount: Number(discountAmount.toFixed(2)),
      taxAmount: Number(taxAmount.toFixed(2)),
      shippingCost: Number(shippingCost.toFixed(2)),
      totalWeightLbs: Number(totalWeight.toFixed(2)),
      grandTotal: Number(grandTotal.toFixed(2))
    }
  }
}
