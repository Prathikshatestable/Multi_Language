# Cross-language integration (C# / TypeScript / JavaScript)

`CSharp_TS_JS` keeps each app buildable in its own `apps/<language>/` tree. This folder holds the
**real REST calls between the three languages** and the shared contracts they use.

## Flow

```
JS client ──POST /orders/quote──▶ TS gateway ──POST /price──▶ C# pricing host
(js-client/client.js)            (ts-gateway/server.ts)      (csharp-pricing-host, OrderKit.PricingService)
```

| Piece | Language | What it does |
|---|---|---|
| `js-client/client.js` | JavaScript (Node 20+) | Sends a garden-plot order (order-handoff-v1) to the gateway |
| `ts-gateway/server.ts` | TypeScript (Node 22.18+ runs it directly) | Validates the order against `order-handoff-v1`, forwards it to C#, returns `price-quote-v1` |
| `csharp-pricing-host/` | C# (.NET 8) | HTTP host around the C# app's own `OrderKit.PricingService` |

The C# host is a separate project outside `apps/csharp`, so the C# app keeps exactly its two
projects (`OrderKit`, `OrderKit.Tests`).

## Contracts

- `contracts/order-handoff-v1.schema.json`: request body (JS → TS → C#)
- `contracts/price-quote-v1.schema.json`: gateway reply (TS → JS)

## Run the tests

```bash
make test-integration
# or
dotnet build integration/csharp-pricing-host/PricingHost.csproj -c Release
node --test integration/tests/*.test.mjs
```

`tests/cross-language.test.mjs` starts the C# host and the TS gateway, then checks:

1. The JS client gets a C#-priced quote through the TS gateway, matching `price-quote-v1`.
2. C# pricing rules (tier, region, expedited, loyalty) come through end to end.
3. The gateway rejects an order that breaks `order-handoff-v1` (400).
4. The C# host rejects an invalid line (400).
5. The gateway returns 502 when the C# service is down.

CI runs them in the `integration-tests` job of `.github/workflows/ci.yml`.

## Run by hand

```bash
dotnet run -c Release --project integration/csharp-pricing-host -- --port 5081
node integration/ts-gateway/server.ts          # GATEWAY_PORT=5082, PRICING_URL=http://127.0.0.1:5081
node integration/js-client/client.js           # prints the quote
```
