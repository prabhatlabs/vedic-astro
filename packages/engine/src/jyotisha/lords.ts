import { CLASSICAL_GRAHAS, RASHI_LORDS } from "../constants.ts";
import type {
  ClassicalGraha,
  GrahaLordship,
  GrahaPosition,
  HouseAnalysisEntry,
  LagnaPosition,
  Rashi,
} from "@vedic-astro/shared";
import { wholeSignHouse } from "./bhava.ts";
import { rashiFromIndex } from "./rashi.ts";

export function lordOfRashi(rashi: Rashi): ClassicalGraha {
  return RASHI_LORDS[rashi];
}

export function analyzeHouses(grahas: GrahaPosition[], lagna: LagnaPosition): {
  houses: HouseAnalysisEntry[];
  graha_lordships: GrahaLordship[];
} {
  const byGraha = new Map(grahas.map((graha) => [graha.graha, graha]));
  const houses: HouseAnalysisEntry[] = [];

  for (let house = 1; house <= 12; house += 1) {
    const rashi = rashiFromIndex(lagna.rashi_index + house - 1);
    const rashi_lord = lordOfRashi(rashi);
    const lord = byGraha.get(rashi_lord);
    if (!lord) {
      throw new Error(`Missing placement for house lord ${rashi_lord}`);
    }
    houses.push({
      house,
      rashi,
      rashi_lord,
      lord_rashi: lord.rashi,
      lord_house: wholeSignHouse(lord.rashi_index, lagna.rashi_index),
    });
  }

  const graha_lordships: GrahaLordship[] = CLASSICAL_GRAHAS.map((graha) => ({
    graha,
    houses: houses.filter((entry) => entry.rashi_lord === graha).map((entry) => entry.house),
  }));

  return { houses, graha_lordships };
}
