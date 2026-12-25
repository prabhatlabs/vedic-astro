import { GRAHAS } from "../constants.ts";
import { calculateAscendant, calculateBody, type EphemerisBody } from "../astronomy/ephemeris.ts";
import { normalizeLongitude } from "../math/angles.ts";
import type { CalculationConfig, Graha, GrahaPosition, LagnaPosition } from "@vedic-astro/shared";
import { nakshatraPada } from "./nakshatra.ts";
import { rashiFromLongitude } from "./rashi.ts";

const BODY_BY_GRAHA: Record<Exclude<Graha, "Ketu">, EphemerisBody> = {
  Surya: "sun",
  Chandra: "moon",
  Mangala: "mars",
  Budha: "mercury",
  Guru: "jupiter",
  Shukra: "venus",
  Shani: "saturn",
  Rahu: "rahu",
};

function decorate(graha: Graha, longitude: number, extras: Omit<GrahaPosition, "graha" | "longitude" | "rashi" | "rashi_index" | "degree_in_rashi" | "degree_split" | "nakshatra" | "pada" | "nakshatra_lord">): GrahaPosition {
  const rashi = rashiFromLongitude(longitude);
  const star = nakshatraPada(longitude);
  return {
    graha,
    longitude,
    ...rashi,
    nakshatra: star.nakshatra,
    pada: star.pada,
    nakshatra_lord: star.lord,
    ...extras,
  };
}

export function calculateGrahas(jdUt: number, config: CalculationConfig): GrahaPosition[] {
  const positions: GrahaPosition[] = [];
  let rahu: GrahaPosition | undefined;

  for (const graha of GRAHAS) {
    if (graha === "Ketu") {
      continue;
    }
    const body = calculateBody(jdUt, BODY_BY_GRAHA[graha], config.node_mode, config.ayanamsa);
    const retrograde = graha !== "Surya" && graha !== "Chandra" && body.speed_longitude < 0;
    const position = decorate(graha, body.longitude, {
      latitude: body.latitude,
      distance_au: body.distance_au,
      speed_longitude: body.speed_longitude,
      retrograde,
    });
    positions.push(position);
    if (graha === "Rahu") {
      rahu = position;
    }
  }

  if (!rahu) {
    throw new Error("Rahu position missing");
  }

  const ketuLongitude = normalizeLongitude(rahu.longitude + 180);
  positions.push(
    decorate("Ketu", ketuLongitude, {
      latitude: -rahu.latitude,
      distance_au: rahu.distance_au,
      speed_longitude: rahu.speed_longitude,
      retrograde: rahu.retrograde,
    }),
  );

  return positions;
}

export function calculateLagna(
  jdUt: number,
  latitude: number,
  longitude: number,
  config: CalculationConfig,
): LagnaPosition {
  const ascendant = calculateAscendant(jdUt, latitude, longitude, config.ayanamsa);
  const rashi = rashiFromLongitude(ascendant);
  const star = nakshatraPada(ascendant);
  return {
    longitude: ascendant,
    ...rashi,
    nakshatra: star.nakshatra,
    pada: star.pada,
    nakshatra_lord: star.lord,
  };
}
