using System.Collections.Generic;

namespace OrderKit.Perf;

public sealed class FakeRowRepository
{
    private readonly Dictionary<int, Dictionary<string, object>> _rows = new();

    public FakeRowRepository()
    {
        for (int i = 1; i <= 50; i++)
        {
            _rows[i] = new Dictionary<string, object>
            {
                ["id"] = i,
                ["label"] = $"row-{i}",
                ["tier"] = "bronze",
            };
        }
    }

    public Dictionary<string, object> GetRow(int rowId) => _rows[rowId];
}

public static class NPlusOneFixture
{
    public static List<string> FetchLabels(IReadOnlyList<int> ids)
    {
        var repo = new FakeRowRepository();
        var labels = new List<string>();
        foreach (var rowId in ids)
        {
            var row = repo.GetRow(rowId);
            labels.Add(row["label"]!.ToString()!);
        }

        return labels;
    }
}