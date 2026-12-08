
const NodeCache = require("node-cache");

// Cache expires automatically after 60 seconds.
const doctorCache = new NodeCache({
  stdTTL: 60,
  checkperiod: 120
});

module.exports = doctorCache;
