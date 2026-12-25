import type { Aspect, CalculationConfig, GrahaPosition, LagnaPosition, TransitGraha } from "@vedic-astro/shared";
import { wholeSignHouse } from "./bhava.ts";
import { calculateDrishti } from "./drishti.ts";
import { calculateGrahas } from "./positions.ts";

export function calculateTransits(
  jdUt: number,
  config: CalculationConfig,
  natalLagna: LagnaPosition,
  natalMoon: GrahaPosition,
): { grahas: TransitGraha[]; aspects: Aspect[] } {
  const positions = calculateGrahas(jdUt, config);
  return {
    grahas: positions.map((graha) => ({
      graha: graha.graha,
      longitude: graha.longitude,
      rashi: graha.rashi,
      nakshatra: graha.nakshatra,
      pada: graha.pada,
      house_from_lagna: wholeSignHouse(graha.rashi_index, natalLagna.rashi_index),
      house_from_moon: wholeSignHouse(graha.rashi_index, natalMoon.rashi_index),
      retrograde: graha.retrograde,
    })),
    aspects: calculateDrishti(positions),
  };
}
