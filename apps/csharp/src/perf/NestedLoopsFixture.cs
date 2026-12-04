namespace OrderKit.Perf;

public static class NestedLoopsFixture
{
    public static int CountTriple(int limit)
    {
        var total = 0;
        for (var a = 0; a < limit; a++)
        {
            for (var b = 0; b < limit; b++)
            {
                for (var c = 0; c < limit; c++)
                {
                    for (var d = 0; d < 3; d++)
                    {
                        total += a + b + c + d;
                    }
                }
            }
        }

        return total;
    }
}