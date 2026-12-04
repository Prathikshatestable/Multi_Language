namespace OrderKit.Perf;

public static class CircularDepA
{
    public static int Combine(int seed) => CircularDepB.Bias(seed) + 1;
}