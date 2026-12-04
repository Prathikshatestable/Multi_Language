const circularB = require("./circular_dep_b");

function combine(seed) {
  return circularB.bias(seed) + 1;
}

module.exports = { combine };