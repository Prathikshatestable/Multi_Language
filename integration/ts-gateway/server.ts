/**
 * TypeScript gateway for the cross-language flow:
 *   JS client -> this gateway (POST /orders/quote) -> C# pricing host (POST /price)
 *
 * Validates the inbound order against contracts/order-handoff-v1.schema.json,
 * forwards it to the C# service over HTTP and returns a price-quote-v1 reply.
 * Plain TypeScript with no dependencies: Node 22.18+ runs it directly
 * (`node server.ts`) by stripping the types.
 *
 *   GATEWAY_PORT  port to listen on            (default 5082)
 *   PRICING_URL   base URL of the C# host      (default http://127.0.0.1:5081)
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { join } from "node:path";

interface HandoffLine { sku: string; qty: number; unitCents?: number; category?: string }
interface Handoff {
  orderId: string; channel: string; currency: string; lines: HandoffLine[];
  tier?: string; region?: string; expedited?: boolean; loyaltyYears?: number;
}
interface PricingReply { orderId: string; currency: string; subtotalCents: number; totalCents: number; pricedBy: string }

const schema = JSON.parse(
  readFileSync(join(import.meta.dirname, "..", "contracts", "order-handoff-v1.schema.json"), "utf8"),
);
const CHANNELS: string[] = schema.properties.channel.enum;

/** Checks a body against order-handoff-v1. Returns the first problem, or null. */
export function validateHandoff(body: unknown): string | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return "body must be a JSON object";
  const o = body as Record<string, unknown>;
  for (const key of schema.required as string[]) {
    if (!(key in o)) return `${key} is required`;
  }
  if (typeof o.orderId !== "string" || o.orderId.length === 0) return "orderId must be a non-empty string";
  if (typeof o.channel !== "string" || !CHANNELS.includes(o.channel)) return `channel must be one of ${CHANNELS.join(", ")}`;
  if (typeof o.currency !== "string" || o.currency.length !== 3) return "currency must be 3 letters";
  if (!Array.isArray(o.lines) || o.lines.length === 0) return "lines must be a non-empty array";
  for (const line of o.lines as Record<string, unknown>[]) {
    if (typeof line?.sku !== "string") return "every line needs a sku";
    if (!Number.isInteger(line.qty) || (line.qty as number) < 1) return "qty must be an integer of at least 1";
  }
  return null;
}

function send(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export function startGateway(port: number, pricingUrl: string) {
  const server = createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      return send(res, 200, { status: "ok", service: "ts-gateway" });
    }
    if (req.method !== "POST" || req.url !== "/orders/quote") {
      return send(res, 404, { error: "not_found" });
    }
    let body: unknown;
    try {
      body = await readJson(req);
    } catch {
      return send(res, 400, { error: "invalid_request", message: "body is not valid JSON" });
    }
    const problem = validateHandoff(body);
    if (problem) return send(res, 400, { error: "invalid_request", message: problem });
    const order = body as Handoff;

    let upstream: Response;
    try {
      upstream = await fetch(`${pricingUrl}/price`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...order, lines: order.lines.map((l) => ({ unitCents: 0, category: "general", ...l })) }),
      });
    } catch (err) {
      return send(res, 502, { error: "pricing_unavailable", message: (err as Error).message });
    }
    const priced = (await upstream.json()) as PricingReply;
    if (!upstream.ok) return send(res, 502, { error: "pricing_rejected", upstream: priced });

    return send(res, 200, {
      orderId: priced.orderId,
      channel: order.channel,
      currency: priced.currency,
      lineCount: order.lines.length,
      subtotalCents: priced.subtotalCents,
      totalCents: priced.totalCents,
      pricedBy: priced.pricedBy,
      gateway: "typescript",
    });
  });
  server.listen(port, "127.0.0.1", () => {
    process.stdout.write(`ts-gateway listening on http://127.0.0.1:${port} -> ${pricingUrl}\n`);
  });
  return server;
}

if (import.meta.main ?? process.argv[1]?.endsWith("server.ts")) {
  startGateway(Number(process.env.GATEWAY_PORT ?? 5082), process.env.PRICING_URL ?? "http://127.0.0.1:5081");
}
