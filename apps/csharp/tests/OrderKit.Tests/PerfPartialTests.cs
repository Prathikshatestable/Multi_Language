using NUnit.Framework;
using OrderKit.Perf;

namespace OrderKit.Tests;

[TestFixture]
public sealed class PerfPartialTests
{
    [Test]
    public void NPlusOne_returns_labels_for_ids()
    {
        var labels = NPlusOneFixture.FetchLabels(new[] { 1, 2, 3 });
        Assert.That(labels, Is.EqualTo(new[] { "row-1", "row-2", "row-3" }));
    }

    [Test]
    public void NestedLoops_increments_total()
    {
        Assert.That(NestedLoopsFixture.CountTriple(2), Is.GreaterThan(0));
    }
}