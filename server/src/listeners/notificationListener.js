const parcelEvents = require('../events/parcelEvents');

const NOTIFY_DELAY_MS = Number(process.env.NOTIFY_DELAY_MS || 2000);
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const ts = () => new Date().toISOString();

async function handleParcelBooked({ trackingId, destinationCity, email }) {
  try {
    console.log(`[NOTIFY] start ${ts()} trackingId=${trackingId} to=${email} city=${destinationCity}`);
    await delay(NOTIFY_DELAY_MS); // simulated SMS gateway
    console.log(`[NOTIFY] done ${ts()} trackingId=${trackingId}`);
  } catch (err) {
    // never crash the server because of a notification
    console.error(`[NOTIFY] failed ${ts()} trackingId=${trackingId}: ${err.message}`);
  }
}

// register once (guard against double require / hot reload)
if (parcelEvents.listenerCount('parcel-booked') === 0) {
  parcelEvents.on('parcel-booked', handleParcelBooked);
}

module.exports = { handleParcelBooked };
