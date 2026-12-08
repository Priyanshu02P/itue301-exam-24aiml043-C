// Same rule as the server (BR-01). The server always recomputes; this is only the live estimate.
export function calcCharge(weightKg, serviceType) {
  const w = Number(weightKg);
  if (weightKg === '' || !Number.isFinite(w) || w < 0.1 || w > 30) return null;
  const base = 50 + 20 * w;
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(Number(total.toFixed(6)));
}
