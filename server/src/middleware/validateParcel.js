const { SERVICE_TYPES } = require('../models/Parcel');
const { CITIES } = require('../constants/cities');

// Runs before any DB call. Only checks shape; hub existence is checked in the controller.
module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body || {};
  const errors = [];
  if (typeof originHubId !== 'string' || !originHubId.trim()) errors.push('originHubId is required');
  let city;
  if (typeof destinationCity !== 'string' || !destinationCity.trim()) errors.push('destinationCity is required');
  else {
    // case-insensitive match, saved with the canonical spelling
    city = CITIES.find((c) => c.toLowerCase() === destinationCity.trim().toLowerCase());
    if (!city) errors.push('destinationCity must be one of the supported cities');
  }
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) errors.push('weightKg must be a number');
  else if (weightKg < 0.1 || weightKg > 30) errors.push('weightKg must be between 0.1 and 30');
  if (serviceType !== undefined && !SERVICE_TYPES.includes(serviceType)) {
    errors.push(`serviceType must be one of: ${SERVICE_TYPES.join(', ')}`);
  }
  if (errors.length) return res.status(400).json({ success: false, message: errors.join('; '), errors });
  req.body.destinationCity = city;
  next();
};
