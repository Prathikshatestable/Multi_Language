namespace OrderKit.Perf;

public static class HighComplexityFixture
{
    public static string RouteShipment(
        bool express,
        bool refrigerated,
        bool hazmat,
        bool international,
        bool signature,
        string region)
    {
        if (express)
        {
            if (refrigerated)
            {
                return hazmat ? "express-cold-hazmat" : "express-cold";
            }

            if (international)
            {
                return signature ? "express-intl-signed" : "express-intl";
            }

            return "express-standard";
        }

        switch (region)
        {
            case "west":
                if (hazmat)
                {
                    return refrigerated ? "ground-west-hazmat-cold" : "ground-west-hazmat";
                }

                return signature ? "ground-west-signed" : "ground-west";
            case "east":
                return international ? "ground-east-intl" : "ground-east";
            default:
                return refrigerated ? "ground-default-cold" : "ground-default";
        }
    }
}