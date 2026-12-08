const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// single shared instance
module.exports = new ParcelEvents();
