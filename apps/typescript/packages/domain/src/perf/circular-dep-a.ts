import { bias } from "./circular-dep-b";

export function combine(seed: number): number {
  return bias(seed) + 1;
}