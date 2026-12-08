const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');
const { cache, HUBS_KEY } = require('../cache');

const LIMIT = 10;
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const search = (q) => new RegExp(escape(String(q).trim().slice(0, 50)), 'i');

// the JWT role can be up to 1 h old, so confirm it against the database
exports.stillAdmin = async (req, res, next) => {
  if (!(await Customer.exists({ _id: req.user.id, role: 'admin' }))) throw new AppError(403, 'Admin access required');
  next();
};

async function paginate(Model, filter, query, populate = []) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const [data, total] = await Promise.all([
    Model.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * LIMIT).limit(LIMIT).populate(populate),
    Model.countDocuments(filter),
  ]);
  return { success: true, data, total, page, pages: Math.max(Math.ceil(total / LIMIT), 1) };
}

exports.stats = async (req, res) => {
  const [byStatus, users, hubs, openHubs] = await Promise.all([
    Parcel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, charge: { $sum: '$charge' } } }]),
    Customer.countDocuments(),
    Hub.countDocuments(),
    Hub.countDocuments({ isOperational: true }),
  ]);
  const parcels = byStatus.reduce((n, s) => n + s.count, 0);
  const revenue = byStatus.filter((s) => s._id !== 'cancelled').reduce((n, s) => n + s.charge, 0);
  const statuses = Object.fromEntries(Parcel.STATUSES.map((k) => [k, byStatus.find((s) => s._id === k)?.count || 0]));
  res.json({ success: true, data: { parcels, revenue, users, hubs, openHubs, statuses } });
};

exports.parcels = async (req, res) => {
  const filter = {};
  if (Parcel.STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.q) filter.$or = [{ trackingId: search(req.query.q) }, { destinationCity: search(req.query.q) }];
  res.json(await paginate(Parcel, filter, req.query, [
    { path: 'customerId', select: 'name email' },
    { path: 'originHubId', select: 'name city' },
  ]));
};

exports.users = async (req, res) => {
  const filter = req.query.q ? { $or: [{ name: search(req.query.q) }, { email: search(req.query.q) }] } : {};
  res.json(await paginate(Customer, filter, req.query));
};

exports.setRole = async (req, res) => {
  if (req.params.id === req.user.id) throw new AppError(400, 'You cannot change your own role');
  const role = req.body && req.body.role;
  if (!['customer', 'agent', 'admin'].includes(role)) throw new AppError(400, 'Invalid role');
  const user = await Customer.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) throw new AppError(404, 'User not found');
  res.json({ success: true, data: user });
};

exports.createHub = async (req, res) => {
  const { name, city, pincode } = req.body || {};
  const hub = await Hub.create({ name, city, pincode });
  cache.del(HUBS_KEY);
  res.status(201).json({ success: true, data: hub });
};
