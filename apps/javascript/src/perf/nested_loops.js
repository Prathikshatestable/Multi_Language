function countTriple(limit) {
  let total = 0;
  for (let a = 0; a < limit; a += 1) {
    for (let b = 0; b < limit; b += 1) {
      for (let c = 0; c < limit; c += 1) {
        for (let d = 0; d < 3; d += 1) {
          total += a + b + c + d;
        }
      }
    }
  }
  return total;
}

module.exports = { countTriple };