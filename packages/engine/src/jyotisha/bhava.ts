import { RASHI_LORDS } from "../constants.ts";
import { normalizeLongitude } from "../math/angles.ts";
import type {
  BhavaChalitPlacement,
  BhavaCusp,
  ClassicalGraha,
  GrahaPosition,
  HouseAnalysisEntry,
  LagnaPosition,
} from "@vedic-astro/shared";
import { rashiFromLongitude } from "./rashi.ts";

export function wholeSignHouse(planetRashiIndex: number, lagnaRashiIndex: number): number {
  return ((planetRashiIndex - lagnaRashiIndex + 12) % 12) + 1;
}

export function arcMidpoint(start: number, end: number): number {
  const span = normalizeLongitude(end - start);
  return normalizeLongitude(start + span / 2);
}

export function longitudeInArc(longitude: number, start: number, end: number): boolean {
  const lon = normalizeLongitude(longitude);
  const from = normalizeLongitude(start);
  const to = normalizeLongitude(end);
  if (from < to) {
    return lon >= from && lon < to;
  }
  return lon >= from || lon < to;
}

export function sripatiHouse(longitude: number, cusps: number[]): number {
  for (let index = 0; index < 12; index += 1) {
    const start = cusps[index];
    const end = cusps[(index + 1) % 12];
    if (start === undefined || end === undefined) {
      throw new Error("Sripati cusp missing");
    }
    if (longitudeInArc(longitude, start, end)) {
      return index + 1;
    }
  }
  throw new Error(`Longitude ${longitude} did not fall in a Sripati house`);
}

export function buildBhavaChalit(cusps: number[], grahas: GrahaPosition[]): {
  cusps: BhavaCusp[];
  placements: BhavaChalitPlacement[];
} {
  const houses: BhavaCusp[] = [];
  for (let house = 1; house <= 12; house += 1) {
    const cusp = cusps[house - 1];
    const next = cusps[house % 12];
    if (cusp === undefined || next === undefined) {
      throw new Error("Sripati cusp missing");
    }
    const madhya = arcMidpoint(cusp, next);
    const rashi = rashiFromLongitude(madhya).rashi;
    houses.push({
      house,
      cusp,
      madhya,
      rashi,
      rashi_lord: RASHI_LORDS[rashi],
    });
  }

  return {
    cusps: houses,
    placements: grahas.map((graha) => ({
      graha: graha.graha,
      house: sripatiHouse(graha.longitude, cusps),
      longitude: graha.longitude,
    })),
  };
}

export function wholeSignMadhyas(lagna: LagnaPosition): number[] {
  return Array.from({ length: 12 }, (_, index) => normalizeLongitude(lagna.longitude + index * 30));
}

export function analyzeSripatiHouses(
  grahas: GrahaPosition[],
  chalita: { cusps: BhavaCusp[]; placements: BhavaChalitPlacement[] },
): { houses: HouseAnalysisEntry[]; graha_lordships: Array<{ graha: ClassicalGraha; houses: number[] }> } {
  const byGraha = new Map(grahas.map((graha) => [graha.graha, graha]));
  const houses: HouseAnalysisEntry[] = chalita.cusps.map((entry) => {
    const lord = byGraha.get(entry.rashi_lord);
    if (!lord) {
      throw new Error(`Missing placement for house lord ${entry.rashi_lord}`);
    }
    const lordPlacement = chalita.placements.find((item) => item.graha === entry.rashi_lord);
    if (!lordPlacement) {
      throw new Error(`Missing chalita placement for ${entry.rashi_lord}`);
    }
    return {
      house: entry.house,
      rashi: entry.rashi,
      rashi_lord: entry.rashi_lord,
      lord_rashi: lord.rashi,
      lord_house: lordPlacement.house,
    };
  });

  const graha_lordships = (["Surya", "Chandra", "Mangala", "Budha", "Guru", "Shukra", "Shani"] as const).map(
    (graha) => ({
      graha,
      houses: houses.filter((entry) => entry.rashi_lord === graha).map((entry) => entry.house),
    }),
  );

  return { houses, graha_lordships };
}
