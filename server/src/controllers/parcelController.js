const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');
const { calcCharge } = require('../utils/charge');
const { generateTrackingId } = require('../utils/trackingId');
const parcelEvents = require('../events/parcelEvents');

const { FLOW } = Parcel;
const HUB_FIELDS = 'name city';

exports.createParcel = async (req, res) => {
  // whitelist: charge, status, customerId, trackingId from the client are ignored
  const { originHubId, destinationCity, weightKg } = req.body;
  const serviceType = req.body.serviceType || 'standard';

  const customer = await Customer.findById(req.user.id).select('email').lean();
  if (!customer) throw new AppError(401, 'Account no longer exists');

  const hub = await Hub.findById(originHubId);
  if (!hub) throw new AppError(400, 'Origin hub does not exist');
  if (!hub.isOperational) throw new AppError(400, 'Origin hub is not operational');

  const charge = calcCharge(weightKg, serviceType);

  let parcel;
  for (let attempt = 0; attempt < 3 && !parcel; attempt++) {
    try {
      parcel = await Parcel.create({
        trackingId: generateTrackingId(),
        customerId: req.user.id,
        originHubId: hub._id,
        destinationCity,
        weightKg,
        serviceType,
        charge,
      });
    } catch (err) {
      const isTrackingCollision = err.code === 11000 && err.keyPattern && err.keyPattern.trackingId;
      if (!isTrackingCollision || attempt === 2) throw err;
    }
  }
  await parcel.populate('originHubId', HUB_FIELDS);

  res.status(201).json({ success: true, data: parcel });

  // fire-and-forget AFTER the response is sent; failures must never affect the API
  try {
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer.email,
    });
  } catch (err) {
    console.error('[EVENT] emit failed:', err.message);
  }
};

exports.listMine = async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1, _id: -1 })
    .populate('originHubId', HUB_FIELDS);
  res.status(200).json({ success: true, count: parcels.length, data: parcels });
};

exports.cancelParcel = async (req, res) => {
  const parcel = await Parcel.findById(req.params.id).select('customerId status');
  if (!parcel) throw new AppError(404, 'Parcel not found');
  if (parcel.customerId.toString() !== req.user.id) throw new AppError(403, 'You can only cancel your own parcels');

  // conditional update closes the race with an agent moving the parcel at the same moment
  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel._id, customerId: req.user.id, status: 'booked' },
    { status: 'cancelled' },
    { new: true, runValidators: true }
  ).populate('originHubId', HUB_FIELDS);
  if (!updated) throw new AppError(400, 'Only parcels with status "booked" can be cancelled');

  res.status(200).json({ success: true, data: updated });
};

exports.advanceStatus = async (req, res) => {
  // agents see tracking IDs (SP…) on slips and screens; the database _id also works
  const ref = req.params.id.trim();
  const filter = /^[a-f\d]{24}$/i.test(ref) ? { _id: ref } : { trackingId: ref.toUpperCase() };
  const parcel = await Parcel.findOne(filter).select('status');
  if (!parcel) throw new AppError(404, 'Parcel not found');

  const current = FLOW.indexOf(parcel.status);
  if (current === -1) throw new AppError(400, `Parcel is ${parcel.status} and cannot be moved`);
  const next = FLOW[current + 1];
  if (!next) throw new AppError(400, 'Parcel is already delivered');

  const requested = req.body && req.body.status;
  if (requested !== undefined && requested !== next) {
    throw new AppError(400, `Invalid move: ${parcel.status} → ${requested}. Next allowed status is "${next}"`);
  }

  const updated = await Parcel.findOneAndUpdate(
    { _id: parcel._id, status: parcel.status },
    { status: next },
    { new: true, runValidators: true }
  ).populate('originHubId', HUB_FIELDS);
  if (!updated) throw new AppError(400, 'Parcel status changed by someone else; reload and retry');

  res.status(200).json({ success: true, data: updated });
};
