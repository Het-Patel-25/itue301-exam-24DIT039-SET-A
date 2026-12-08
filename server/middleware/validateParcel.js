const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

  if (!originHubId || typeof originHubId !== 'string' || !originHubId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'originHubId is required.',
    });
  }

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string.',
    });
  }

  // Reject non-numeric values as well as numeric strings (e.g., "2") so strict number types are enforced.
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a finite number.',
    });
  }

  if (
    serviceType !== undefined &&
    !ALLOWED_SERVICE_TYPES.includes(serviceType)
  ) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'.",
    });
  }

  return next();
}

module.exports = validateParcel;
