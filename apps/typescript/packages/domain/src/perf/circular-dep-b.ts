import { combine } from "./circular-dep-a";

export function bias(seed: number): number {
  return combine(seed + 1) % 7;
}