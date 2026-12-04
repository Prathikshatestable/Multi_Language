using System.Net;
using System.Text;
using System.Text.Json;
using OrderKit;

// C# pricing endpoint for the cross-language flow:
//   JS client -> TS gateway (POST /orders/quote) -> this host (POST /price)
// Prices with OrderKit.PricingService, the C# app's own pricing logic.
//
//   GET  /health -> {"status":"ok","service":"csharp-pricing"}
//   POST /price  -> body: order-handoff-v1 (+ pricing fields), reply: price-quote-v1

int port = 5081;
for (int i = 0; i < args.Length - 1; i++)
{
    if (args[i] == "--port") port = int.Parse(args[i + 1]);
}
string envPort = Environment.GetEnvironmentVariable("PRICING_PORT");
if (!string.IsNullOrEmpty(envPort)) port = int.Parse(envPort);

var listener = new HttpListener();
listener.Prefixes.Add($"http://127.0.0.1:{port}/");
listener.Start();
Console.WriteLine($"csharp-pricing listening on http://127.0.0.1:{port}");

var pricing = new PricingService();
var json = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

while (listener.IsListening)
{
    HttpListenerContext ctx = await listener.GetContextAsync();
    try
    {
        Handle(ctx);
    }
    catch (Exception ex)
    {
        Reply(ctx, 500, new { error = ex.GetType().Name, message = ex.Message });
    }
}

void Handle(HttpListenerContext ctx)
{
    string path = ctx.Request.Url?.AbsolutePath ?? "/";
    string method = ctx.Request.HttpMethod;

    if (method == "GET" && path == "/health")
    {
        Reply(ctx, 200, new { status = "ok", service = "csharp-pricing" });
        return;
    }
    if (method != "POST" || path != "/price")
    {
        Reply(ctx, 404, new { error = "not_found", path });
        return;
    }

    using var reader = new StreamReader(ctx.Request.InputStream, Encoding.UTF8);
    PriceRequest req = JsonSerializer.Deserialize<PriceRequest>(reader.ReadToEnd(), json);
    string problem = Validate(req);
    if (problem != null)
    {
        Reply(ctx, 400, new { error = "invalid_request", message = problem });
        return;
    }

    var order = new Order(req.OrderId, req.Tier);
    foreach (PriceLine l in req.Lines)
    {
        order.AddLine(new OrderLine(l.Sku, l.Qty, l.UnitCents, l.Category ?? "general"));
    }

    long total = pricing.PriceCents(order, req.Region, req.Expedited, req.LoyaltyYears);
    Reply(ctx, 200, new
    {
        orderId = req.OrderId,
        currency = req.Currency,
        subtotalCents = order.SubtotalCents(),
        totalCents = total,
        pricedBy = "csharp/OrderKit.PricingService"
    });
}

static string Validate(PriceRequest r)
{
    if (r == null) return "body must be a JSON object";
    if (string.IsNullOrWhiteSpace(r.OrderId)) return "orderId is required";
    if (r.Currency == null || r.Currency.Length != 3) return "currency must be 3 letters";
    if (r.Lines == null || r.Lines.Count == 0) return "lines must not be empty";
    foreach (PriceLine l in r.Lines)
    {
        if (string.IsNullOrWhiteSpace(l.Sku)) return "every line needs a sku";
        if (l.Qty < 1) return "qty must be at least 1";
        if (l.UnitCents < 0) return "unitCents must not be negative";
    }
    return null;
}

static void Reply(HttpListenerContext ctx, int status, object body)
{
    byte[] bytes = JsonSerializer.SerializeToUtf8Bytes(body);
    ctx.Response.StatusCode = status;
    ctx.Response.ContentType = "application/json";
    ctx.Response.ContentLength64 = bytes.Length;
    ctx.Response.OutputStream.Write(bytes, 0, bytes.Length);
    ctx.Response.Close();
}

sealed class PriceRequest
{
    public string OrderId { get; set; }
    public string Channel { get; set; }
    public string Currency { get; set; }
    public string Tier { get; set; }
    public string Region { get; set; }
    public bool Expedited { get; set; }
    public int LoyaltyYears { get; set; }
    public List<PriceLine> Lines { get; set; }
}

sealed class PriceLine
{
    public string Sku { get; set; }
    public int Qty { get; set; }
    public long UnitCents { get; set; }
    public string Category { get; set; }
}
