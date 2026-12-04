using System.Globalization;
using System.IO.Compression;
using System.Security.Cryptography;

namespace OrderKit.Perf;

public static class UnusedImportsFixture
{
    public static int DiscountedParcel(double weightKg) =>
        HighComplexityFixture.RouteShipment(false, false, false, false, false, "west").Length + (int)weightKg;
}