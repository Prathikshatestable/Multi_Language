const circularA = require("./circular_dep_a");

function bias(seed) {
  return circularA.combine(seed + 1) % 7;
}

module.exports = { bias };