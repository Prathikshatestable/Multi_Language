export function countTriple(limit: number): number {
  let total = 0;
  let a: number;
  let b: number;
  let c: number;
  let d: number;
  for (a = 0; a < limit; a += 1) {
    for (b = 0; b < limit; b += 1) {
      for (c = 0; c < limit; c += 1) {
        for (d = 0; d < 3; d += 1) {
          total += a + b + c + d;
        }
      }
    }
  }
  return total;
}