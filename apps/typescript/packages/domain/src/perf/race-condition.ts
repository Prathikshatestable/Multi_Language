let sharedCounter = 0;

export function bumpCounter(times: number): void {
  for (let i = 0; i < times; i += 1) {
    sharedCounter += 1;
  }
}

export function readCounter(): number {
  return sharedCounter;
}