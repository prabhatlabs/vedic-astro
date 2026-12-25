import { RASHIS } from "../constants.ts";
import { normalizeLongitude, splitDegree } from "../math/angles.ts";
import type { Rashi } from "@vedic-astro/shared";

export function rashiIndex(longitude: number): number {
  return Math.floor(normalizeLongitude(longitude) / 30);
}

export function rashiFromLongitude(longitude: number): {
  rashi: Rashi;
  rashi_index: number;
  degree_in_rashi: number;
  degree_split: ReturnType<typeof splitDegree>;
} {
  const normalized = normalizeLongitude(longitude);
  const rashi_index = rashiIndex(normalized);
  const rashi = RASHIS[rashi_index];
  if (!rashi) {
    throw new Error(`Invalid rashi index ${rashi_index}`);
  }
  const degree_in_rashi = normalized - rashi_index * 30;
  return {
    rashi,
    rashi_index,
    degree_in_rashi,
    degree_split: splitDegree(degree_in_rashi),
  };
}

export function rashiFromIndex(index: number): Rashi {
  const rashi = RASHIS[((index % 12) + 12) % 12];
  if (!rashi) {
    throw new Error(`Invalid rashi index ${index}`);
  }
  return rashi;
}

export function isOddRashi(index: number): boolean {
  return index % 2 === 0;
}

export function rashiModality(index: number): "movable" | "fixed" | "dual" {
  const mod = ((index % 12) + 12) % 12 % 3;
  if (mod === 0) return "movable";
  if (mod === 1) return "fixed";
  return "dual";
}
