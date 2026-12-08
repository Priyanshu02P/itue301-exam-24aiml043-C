process.env.JWT_SECRET = 'test-secret';
process.env.NOTIFY_DELAY_MS = process.env.NOTIFY_DELAY_MS || '300';
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const request = require('supertest');
const app = require('../src/app');
const Customer = require('../src/models/Customer');
const Hub = require('../src/models/Hub');

const URI = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/swiftparcel_test';
const api = () => request(app);

async function connect() {
  await mongoose.connect(URI);
  await mongoose.connection.dropDatabase();
  await Promise.all([Customer.init(), Hub.init(), require('../src/models/Parcel').init()]); // build unique indexes
}
async function disconnect() {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}

async function registerAndLogin(email, role = 'customer') {
  if (role === 'customer') {
    await api().post('/api/v1/auth/register').send({ name: 'Test', email, password: 'secret1' });
  } else {
    await Customer.create({ name: role, email, password: await bcrypt.hash('secret1', 4), role });
  }
  const res = await api().post('/api/v1/auth/login').send({ email, password: 'secret1' });
  return { token: res.body.token, id: res.body.customer.id, auth: { Authorization: `Bearer ${res.body.token}` } };
}

const makeHub = (over = {}) => Hub.create({ name: 'H', city: 'Surat', pincode: '395003', ...over });

module.exports = { api, connect, disconnect, registerAndLogin, makeHub, app };
