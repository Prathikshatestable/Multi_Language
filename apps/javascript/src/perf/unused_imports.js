const crypto = require("crypto");
const zlib = require("zlib");
const { routeShipment } = require("./high_complexity");

function discountedParcel(weightKg) {
  return routeShipment(false, false, false, false, false, "west").length + weightKg;
}

module.exports = { discountedParcel, crypto, zlib };