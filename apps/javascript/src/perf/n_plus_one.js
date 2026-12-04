class FakeRepository {
  constructor() {
    this._rows = {};
    for (let i = 1; i <= 50; i += 1) {
      this._rows[i] = { id: i, label: `row-${i}`, tier: "silver" };
    }
  }

  getRow(rowId) {
    return this._rows[rowId];
  }
}

function fetchLabels(ids) {
  const repo = new FakeRepository();
  const labels = [];
  for (const rowId of ids) {
    const row = repo.getRow(rowId);
    labels.push(row.label);
  }
  return labels;
}

module.exports = { fetchLabels };