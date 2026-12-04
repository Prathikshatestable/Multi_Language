const assert = require("assert");
const { fetchLabels } = require("../src/perf/n_plus_one");
const { countTriple } = require("../src/perf/nested_loops");

describe("perf partial PSC fixtures", () => {
  it("fetchLabels returns row labels", () => {
    assert.deepStrictEqual(fetchLabels([1, 2, 3]), ["row-1", "row-2", "row-3"]);
  });

  it("countTriple returns positive total", () => {
    assert.ok(countTriple(2) > 0);
  });
});