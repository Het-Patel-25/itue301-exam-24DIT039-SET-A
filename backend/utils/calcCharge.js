/**
 * Calculates parcel delivery charge.
 * Formula: base 50 + (20 * weightKg); multiplied by 1.5 for express; rounded to nearest rupee.
 */
function calcCharge(weightKg, serviceType = 'standard') {
  const numericWeight = Number(weightKg);
  if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
    throw new Error('weightKg must be a positive number');
  }

  if (serviceType !== 'standard' && serviceType !== 'express') {
    throw new Error("serviceType must be 'standard' or 'express'");
  }

  const baseCharge = 50 + 20 * numericWeight;
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
}

module.exports = calcCharge;
