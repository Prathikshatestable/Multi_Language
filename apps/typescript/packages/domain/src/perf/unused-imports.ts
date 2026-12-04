import { createHash } from "crypto";
import { gzipSync } from "zlib";
import { routeShipment } from "./high-complexity";

export function discountedParcel(weightKg: number): number {
  return routeShipment(false, false, false, false, false, "west").length + weightKg;
}

export { createHash, gzipSync };