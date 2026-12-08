// Mirrors server BR-01. The server always recomputes the charge; this is only the live estimate.
export const BASE_CHARGE = 50
export const PER_KG_CHARGE = 20
export const EXPRESS_MULTIPLIER = 1.5
export const MIN_WEIGHT_KG = 0.1
export const MAX_WEIGHT_KG = 30

export function isValidWeight(weightKg) {
  if (weightKg === '' || weightKg === null || weightKg === undefined) return false
  const weight = Number(weightKg)
  return Number.isFinite(weight) && weight >= MIN_WEIGHT_KG && weight <= MAX_WEIGHT_KG
}

export function getChargeBreakdown(weightKg, serviceType) {
  const weightCharge = PER_KG_CHARGE * weightKg
  const subtotal = BASE_CHARGE + weightCharge
  const multiplier = serviceType === 'express' ? EXPRESS_MULTIPLIER : 1
  return {
    base: BASE_CHARGE,
    weightCharge,
    multiplier,
    // toFixed guards against float noise such as 79.50000000000001 (same as the server)
    total: Math.round(Number((subtotal * multiplier).toFixed(6))),
  }
}

const rupeeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatRupees(amount) {
  return Number.isFinite(Number(amount)) ? rupeeFormatter.format(Number(amount)) : '—'
}
