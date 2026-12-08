require('dotenv').config();
const mongoose = require('mongoose');

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set (see .env.example)');
if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set (see .env.example)');

require('./listeners/notificationListener'); // register once at start
const app = require('./app');

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`SwiftParcel API listening on :${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
