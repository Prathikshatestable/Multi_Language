class FakeRepository {
  private readonly _rows: Record<number, { id: number; label: string; tier: string }> = {};

  constructor() {
    for (let i = 1; i <= 50; i += 1) {
      this._rows[i] = { id: i, label: `row-${i}`, tier: "silver" };
    }
  }

  getRow(rowId: number) {
    return this._rows[rowId];
  }
}

export function fetchLabels(ids: readonly number[]): string[] {
  const repo = new FakeRepository();
  const labels: string[] = [];
  for (const rowId of ids) {
    labels.push(repo.getRow(rowId).label);
  }
  return labels;
}