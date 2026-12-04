namespace OrderKit.Perf;

public static class CircularDepB
{
    public static int Bias(int seed) => CircularDepA.Combine(seed + 1) % 7;
}