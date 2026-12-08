const crypto = require('crypto');
// SP + epoch ms + 4 random digits
function generateTrackingId() {
  return `SP${Date.now()}${String(crypto.randomInt(0, 10000)).padStart(4, '0')}`;
}
module.exports = { generateTrackingId };
