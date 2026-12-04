let sharedCounter = 0;

function bumpCounter(times) {
  for (let i = 0; i < times; i += 1) {
    sharedCounter += 1;
  }
}

function readCounter() {
  return sharedCounter;
}

module.exports = { bumpCounter, readCounter };