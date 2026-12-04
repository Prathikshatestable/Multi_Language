using System.Collections.Generic;

namespace OrderKit.Perf;

public static class AllocationInLoopFixture
{
    public static string BuildReport(int rows)
    {
        var chunks = new List<string>();
        for (var i = 0; i < rows; i++)
        {
            chunks.Add(new string('x', 256) + i);
        }

        return string.Join(",", chunks);
    }
}