const NodeCache = require('node-cache');
// One shared in-process cache. TTL 60 s (Task 5a).
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const HUBS_KEY = 'hubs:all';
module.exports = { cache, HUBS_KEY };
