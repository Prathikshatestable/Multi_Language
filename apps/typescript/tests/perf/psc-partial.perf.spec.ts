import { expect } from "chai";
import { fetchLabels } from "../../packages/domain/src/perf/n-plus-one";
import { countTriple } from "../../packages/domain/src/perf/nested-loops";

describe("perf PSC partial fixtures", () => {
  it("fetchLabels returns row labels", () => {
    expect(fetchLabels([1, 2, 3])).to.deep.equal(["row-1", "row-2", "row-3"]);
  });

  it("countTriple returns positive total", () => {
    expect(countTriple(2)).to.be.greaterThan(0);
  });
});