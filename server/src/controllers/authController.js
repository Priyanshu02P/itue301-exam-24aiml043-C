const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');

const toPublic = (c) => ({ id: c._id, name: c.name, email: c.email, phone: c.phone, role: c.role });
const isStr = (v) => typeof v === 'string';

exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (!isStr(name) || !name.trim()) throw new AppError(400, 'name is required');
  if (!isStr(email) || !email.trim()) throw new AppError(400, 'email is required');
  if (!isStr(password) || password.length < 6) throw new AppError(400, 'password must be at least 6 characters');

  const hash = await bcrypt.hash(password, 10);
  // role is NOT read from the body: BR-05
  const customer = await Customer.create({ name, email, password: hash, phone: isStr(phone) ? phone : undefined, role: 'customer' });
  res.status(201).json({ success: true, data: toPublic(customer) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!isStr(email) || !isStr(password)) throw new AppError(400, 'email and password are required');

  const customer = await Customer.findOne({ email: email.toLowerCase().trim() }).select('+password');
  const ok = customer && (await bcrypt.compare(password, customer.password));
  if (!ok) throw new AppError(401, 'Invalid email or password');

  const token = jwt.sign({ id: customer._id.toString(), role: customer.role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
    algorithm: 'HS256',
  });
  res.status(200).json({ success: true, token, customer: toPublic(customer) });
};
