/**
 * Computes parcel charge: (50 + 20 * weightKg) * (express ? 1.5 : 1), rounded to nearest rupee.
 */
function calcCharge(weightKg, serviceType = 'standard') {
  const base = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}

module.exports = calcCharge;
