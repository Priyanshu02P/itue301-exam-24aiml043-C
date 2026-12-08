// Usage: npm run seed   → 4 hubs (one non-operational) + 1 agent + 1 admin
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Rajkot Hub (closed)', city: 'Rajkot', pincode: '360001', isOperational: false },
  ]);
  const hash = await bcrypt.hash('agent123', 10);
  for (const [name, email, role] of [
    ['Demo Agent', 'agent@swiftparcel.test', 'agent'],
    ['Demo Admin', 'admin@swiftparcel.test', 'admin'],
  ]) {
    await Customer.updateOne({ email }, { $set: { name, email, password: hash, role } }, { upsert: true });
  }
  console.log('Seeded 4 hubs, agent@swiftparcel.test and admin@swiftparcel.test (password: agent123)');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
