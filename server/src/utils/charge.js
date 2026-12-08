// BR-01: charge = round((50 + 20 * kg) * (express ? 1.5 : 1)) in whole rupees
function calcCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  const total = serviceType === 'express' ? base * 1.5 : base;
  // toFixed guards against float noise such as 79.50000000000001
  return Math.round(Number(total.toFixed(6)));
}
module.exports = { calcCharge };
