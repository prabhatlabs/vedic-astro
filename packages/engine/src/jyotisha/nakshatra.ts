import { NAKSHATRA_SPAN, NAKSHATRAS, PADA_SPAN, VIMSHOTTARI_LORDS } from "../constants.ts";
import { normalizeLongitude } from "../math/angles.ts";
import type { Graha, NakshatraPada } from "@vedic-astro/shared";

export function nakshatraPada(longitude: number): NakshatraPada {
  const normalized = normalizeLongitude(longitude);
  const nakshatra_index = Math.min(26, Math.floor(normalized / NAKSHATRA_SPAN));
  const position = normalized - nakshatra_index * NAKSHATRA_SPAN;
  const pada = Math.min(4, Math.floor(position / PADA_SPAN) + 1);
  const nakshatra = NAKSHATRAS[nakshatra_index];
  const lord = VIMSHOTTARI_LORDS[nakshatra_index % 9];
  if (!nakshatra || !lord) {
    throw new Error(`Invalid nakshatra index ${nakshatra_index}`);
  }
  return { nakshatra, nakshatra_index, pada, lord };
}

export function nakshatraLord(index: number): Graha {
  const lord = VIMSHOTTARI_LORDS[index % 9];
  if (!lord) {
    throw new Error(`Invalid nakshatra lord index ${index}`);
  }
  return lord;
}
