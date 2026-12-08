const mongoose = require('mongoose');
const { CITIES } = require('../constants/cities');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const STATUSES = [...FLOW, 'cancelled'];
const SERVICE_TYPES = ['standard', 'express'];

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: [true, 'trackingId is required'], unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    destinationCity: {
      type: String,
      required: [true, 'destinationCity is required'],
      trim: true,
      enum: { values: CITIES, message: 'destinationCity must be one of the supported cities' },
    },
    weightKg: {
      type: Number,
      required: [true, 'weightKg is required'],
      min: [0.1, 'weightKg must be at least 0.1'],
      max: [30, 'weightKg must be at most 30'],
    },
    serviceType: { type: String, enum: SERVICE_TYPES, default: 'standard' },
    charge: { type: Number, min: [0, 'charge cannot be negative'] },
    status: { type: String, enum: STATUSES, default: 'booked' },
  },
  { timestamps: true }
);

parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
module.exports.FLOW = FLOW;
module.exports.STATUSES = STATUSES;
module.exports.SERVICE_TYPES = SERVICE_TYPES;
