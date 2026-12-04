namespace OrderKit.Perf;

public static class RaceConditionFixture
{
    private static int _sharedCounter;

    public static void BumpCounter(int times)
    {
        for (var i = 0; i < times; i++)
        {
            _sharedCounter++;
        }
    }

    public static int ReadCounter() => _sharedCounter;
}