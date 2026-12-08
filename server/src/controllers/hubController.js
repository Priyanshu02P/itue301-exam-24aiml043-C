const Hub = require('../models/Hub');
const AppError = require('../utils/AppError');
const { cache, HUBS_KEY } = require('../cache');

exports.listHubs = async (req, res) => {
  const cached = cache.get(HUBS_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, count: cached.length, data: cached });
  }
  const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
  cache.set(HUBS_KEY, hubs);
  res.set('X-Cache', 'MISS');
  res.status(200).json({ success: true, count: hubs.length, data: hubs });
};

exports.toggleHub = async (req, res) => {
  // atomic flip: two concurrent toggles always net to two flips
  const hub = await Hub.findByIdAndUpdate(req.params.id, [{ $set: { isOperational: { $not: '$isOperational' } } }], {
    new: true,
    updatePipeline: true,
  });
  if (!hub) throw new AppError(404, 'Hub not found');
  cache.del(HUBS_KEY); // next GET is a MISS and shows the new value
  res.status(200).json({ success: true, data: hub });
};
