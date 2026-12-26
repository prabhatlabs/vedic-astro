import { describe, expect, test } from "bun:test";
import type { ChartResult } from "@vedic-astro/shared";
import { buildAvakhada, matchNamaAkshara, padaSyllable } from "../src/lib/avakhada.ts";

function chartWithMoon(): ChartResult {
  return {
    grahas: [
      {
        graha: "Chandra",
        longitude: 237.62,
        latitude: 0,
        distance_au: 0,
        speed_longitude: 13,
        retrograde: false,
        rashi: "Vrishchika",
        rashi_index: 7,
        degree_in_rashi: 27.62,
        degree_split: { degree: 27, minute: 37, second: 0 },
        nakshatra: "Jyeshtha",
        pada: 4,
        nakshatra_lord: "Budha",
      },
    ],
  } as ChartResult;
}

describe("avakhada", () => {
  test("derives Moon-based attributes for Vrishchika Jyeshtha pada 4", () => {
    expect(buildAvakhada(chartWithMoon())).toEqual({
      varna: "Brahmin",
      vashya: "Keeta",
      yoni: "Deer",
      gana: "Rakshasa",
      nadi: "Adi",
      sign: "Vrishchika",
      sign_lord: "Mangala",
      charan: 4,
      tatva: "Water",
      name_syllable: "Yu",
    });
  });

  test("returns the pada syllable used for nama-akshara", () => {
    expect(padaSyllable("Chitra", 1)).toBe("Pe");
    expect(padaSyllable("Jyeshtha", 4)).toBe("Yu");
  });

  test("compares the given first name with the birth syllable", () => {
    expect(matchNamaAkshara("Yuvraj Singh", "Yu")).toBe("matches");
    expect(matchNamaAkshara("Prabhat Mishra", "Yu")).toBe("does_not_match");
    expect(matchNamaAkshara("प्रभात", "Yu")).toBe("could_not_compare");
  });
});
