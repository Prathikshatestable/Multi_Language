"use strict";
/**
 * JavaScript client for the cross-language flow:
 *   this client -> TS gateway (POST /orders/quote) -> C# pricing host (POST /price)
 *
 * Usage: node client.js [gatewayUrl]   (default http://127.0.0.1:5082)
 */

/** Sends an order-handoff-v1 body to the gateway; resolves to { status, body }. */
async function requestQuote(gatewayUrl, order) {
  const res = await fetch(`${gatewayUrl}/orders/quote`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(order),
  });
  return { status: res.status, body: await res.json() };
}

/** A garden-plot order shaped like the JavaScript app's own data (GraniteMill). */
const SAMPLE_ORDER = {
  orderId: "GM-1001",
  channel: "garden",
  currency: "USD",
  tier: "gold",
  region: "domestic",
  lines: [
    { sku: "PLOT-RAISED-BED", qty: 4, unitCents: 2500, category: "general" },
  ],
};

module.exports = { requestQuote, SAMPLE_ORDER };

if (require.main === module) {
  const url = process.argv[2] || "http://127.0.0.1:5082";
  requestQuote(url, SAMPLE_ORDER).then(
    (r) => { process.stdout.write(JSON.stringify(r, null, 2) + "\n"); process.exit(r.status === 200 ? 0 : 1); },
    (e) => { process.stderr.write(`gateway unreachable: ${e.message}\n`); process.exit(1); },
  );
}
