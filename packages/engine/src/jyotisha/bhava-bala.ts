import { CLASSICAL_GRAHAS, RASHI_LORDS } from "../constants.ts";
import type {
  BhavaBalaEntry,
  BhavaChalitPlacement,
  CalculationConfig,
  GrahaPosition,
  LagnaPosition,
  ShadbalaGraha,
} from "@vedic-astro/shared";
import { normalizeLongitude } from "../math/angles.ts";
import { sripatiDrishtiOn } from "./drishti.ts";
import { rashiFromLongitude } from "./rashi.ts";

function signTypePowerlessHouse(madhya: number): number {
  const { rashi, degree_in_rashi } = rashiFromLongitude(madhya);
  if (rashi === "Vrishchika") return 1;
  if (
    rashi === "Mesha" ||
    rashi === "Vrishabha" ||
    rashi === "Simha" ||
    (rashi === "Makara" && degree_in_rashi < 15) ||
    (rashi === "Dhanu" && degree_in_rashi >= 15)
  ) {
    return 4;
  }
  if (
    rashi === "Mithuna" ||
    rashi === "Kanya" ||
    rashi === "Tula" ||
    rashi === "Kumbha" ||
    (rashi === "Dhanu" && degree_in_rashi < 15)
  ) {
    return 7;
  }
  return 10;
}

function bhavaDig(house: number, madhya: number): number {
  let difference = signTypePowerlessHouse(madhya) - house;
  if (difference < 0) difference += 12;
  if (difference > 6) difference = 12 - difference;
  return difference * 10;
}

function isBhavaBenefic(graha: GrahaPosition, elongation: number): boolean {
  if (graha.graha === "Guru" || graha.graha === "Shukra" || graha.graha === "Budha") return true;
  if (graha.graha === "Chandra") return elongation < 180;
  return false;
}

export function calculateBhavaBala(args: {
  grahas: GrahaPosition[];
  lagna: LagnaPosition;
  madhyas: number[];
  shadbala: ShadbalaGraha[];
  houseMethod: CalculationConfig["house_method"];
  chalitaPlacements: BhavaChalitPlacement[];
}): BhavaBalaEntry[] {
  const sun = args.grahas.find((graha) => graha.graha === "Surya");
  const moon = args.grahas.find((graha) => graha.graha === "Chandra");
  if (!sun || !moon) throw new Error("Sun or Moon missing");
  const elongation = normalizeLongitude(moon.longitude - sun.longitude);
  const strength = new Map(args.shadbala.map((item) => [item.graha, item.total]));

  return args.madhyas.map((madhya, index) => {
    const house = index + 1;
    const rashi = rashiFromLongitude(madhya).rashi;
    const lord = RASHI_LORDS[rashi];
    const bhavadhipati = strength.get(lord);
    if (bhavadhipati === undefined) {
      throw new Error(`Missing Shadbala for ${lord}`);
    }
    let drishti = 0;
    for (const graha of args.grahas) {
      if (!(CLASSICAL_GRAHAS as readonly string[]).includes(graha.graha)) continue;
      const value = sripatiDrishtiOn(graha, madhya);
      const signed = isBhavaBenefic(graha, elongation) ? value : -value;
      drishti += graha.graha === "Guru" || graha.graha === "Budha" ? signed : signed / 4;
    }
    const occupants = args.grahas
      .filter((graha) => {
        if (args.houseMethod === "whole_sign") {
          return ((graha.rashi_index - args.lagna.rashi_index + 12) % 12) + 1 === house;
        }
        return args.chalitaPlacements.find((item) => item.graha === graha.graha)?.house === house;
      })
      .map((graha) => graha.graha);

    const total = bhavadhipati + bhavaDig(house, madhya) + drishti;
    return {
      house,
      madhya,
      rashi,
      lord,
      bhavadhipati,
      dig: bhavaDig(house, madhya),
      drishti,
      occupants,
      total,
      total_rupas: total / 60,
    };
  });
}
