// End-to-end test of the real cross-language REST chain:
//   JS client -> TS gateway (node) -> C# pricing host (dotnet, OrderKit.PricingService)
// Run from the repo root after building the host:
//   dotnet build integration/csharp-pricing-host/PricingHost.csproj -c Release
//   node --test integration/tests/*.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const require = createRequire(import.meta.url);
const { requestQuote, SAMPLE_ORDER } = require("../js-client/client.js");
const quoteSchema = JSON.parse(readFileSync(join(root, "contracts", "price-quote-v1.schema.json"), "utf8"));

const PRICING_PORT = 5181;
const GATEWAY_PORT = 5182;
const PRICING_URL = `http://127.0.0.1:${PRICING_PORT}`;
const GATEWAY_URL = `http://127.0.0.1:${GATEWAY_PORT}`;
const procs = [];

function start(cmd, args, env) {
  const p = spawn(cmd, args, { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  p.stderr.on("data", (d) => process.stderr.write(`[${cmd}] ${d}`));
  procs.push(p);
  return p;
}

async function waitHealthy(url, ms = 60000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(`${url}/health`);
      if (r.ok) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`${url} did not become healthy`);
}

/** Minimal check of a reply against price-quote-v1 (required keys, types, consts, enums). */
function assertMatchesQuoteSchema(body) {
  for (const key of quoteSchema.required) assert.ok(key in body, `reply is missing ${key}`);
  for (const [key, rule] of Object.entries(quoteSchema.properties)) {
    const v = body[key];
    if (rule.type === "integer") assert.ok(Number.isInteger(v) && v >= (rule.minimum ?? -Infinity), `${key} must be an integer`);
    if (rule.type === "string") assert.equal(typeof v, "string", `${key} must be a string`);
    if (rule.const) assert.equal(v, rule.const, `${key} must be ${rule.const}`);
    if (rule.enum) assert.ok(rule.enum.includes(v), `${key} must be one of ${rule.enum}`);
  }
}

before(async () => {
  start("dotnet", ["run", "--no-build", "-c", "Release", "--project", join(root, "csharp-pricing-host"), "--", "--port", String(PRICING_PORT)], {});
  start(process.execPath, [join(root, "ts-gateway", "server.ts")], { GATEWAY_PORT: String(GATEWAY_PORT), PRICING_URL });
  await waitHealthy(PRICING_URL);
  await waitHealthy(GATEWAY_URL);
});

after(() => {
  for (const p of procs) p.kill();
});

test("JS client gets a C#-priced quote through the TS gateway", async () => {
  const { status, body } = await requestQuote(GATEWAY_URL, SAMPLE_ORDER);
  assert.equal(status, 200, JSON.stringify(body));
  assertMatchesQuoteSchema(body);
  // OrderKit.PricingService: 4 x 2500 = 10000, gold -5% = 9500, domestic +250 = 9750.
  assert.equal(body.subtotalCents, 10000);
  assert.equal(body.totalCents, 9750);
  assert.equal(body.orderId, "GM-1001");
  assert.equal(body.channel, "garden");
});

test("C# pricing rules apply end to end (platinum, eu, expedited, loyalty)", async () => {
  const order = {
    orderId: "GM-1002", channel: "wholesale", currency: "EUR", tier: "platinum",
    region: "eu", expedited: true, loyaltyYears: 5,
    lines: [{ sku: "SEED-TOMATO", qty: 10, unitCents: 300 }, { sku: "HOSE-25M", qty: 1, unitCents: 4000, category: "bulk" }],
  };
  const { status, body } = await requestQuote(GATEWAY_URL, order);
  assert.equal(status, 200, JSON.stringify(body));
  // subtotal 7000; platinum -10% = 6300; eu +1200 = 7500; expedited (2 lines) +1500 = 9000; loyalty 5y -500 = 8500.
  assert.equal(body.subtotalCents, 7000);
  assert.equal(body.totalCents, 8500);
});

test("gateway rejects an order that breaks order-handoff-v1", async () => {
  const { status, body } = await requestQuote(GATEWAY_URL, { ...SAMPLE_ORDER, channel: "mail-order" });
  assert.equal(status, 400);
  assert.match(body.message, /channel/);
});

test("C# host rejects an invalid line the gateway forwards", async () => {
  const res = await fetch(`${PRICING_URL}/price`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ orderId: "X", currency: "USD", lines: [{ sku: "A", qty: 0, unitCents: 1 }] }),
  });
  assert.equal(res.status, 400);
});

test("gateway reports 502 when the C# service is down", async () => {
  const { startGateway } = await import("../ts-gateway/server.ts");
  const lonely = startGateway(5183, "http://127.0.0.1:5199");
  try {
    await waitHealthy("http://127.0.0.1:5183", 5000);
    const { status, body } = await requestQuote("http://127.0.0.1:5183", SAMPLE_ORDER);
    assert.equal(status, 502);
    assert.equal(body.error, "pricing_unavailable");
  } finally {
    lonely.close();
  }
});
