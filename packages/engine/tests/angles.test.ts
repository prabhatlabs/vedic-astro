import { describe, expect, test } from "bun:test";
import { NAKSHATRA_SPAN, PADA_SPAN } from "../src/constants.ts";
import { angularDistance, normalizeLongitude } from "../src/math/angles.ts";
import { wholeSignHouse } from "../src/jyotisha/bhava.ts";
import { nakshatraPada } from "../src/jyotisha/nakshatra.ts";
import { rashiFromLongitude } from "../src/jyotisha/rashi.ts";
import { karanaName } from "../src/jyotisha/panchanga.ts";
import { vargaRashiIndex } from "../src/jyotisha/varga.ts";

describe("longitude normalization", () => {
  test("wraps into [0, 360)", () => {
    expect(normalizeLongitude(0)).toBe(0);
    expect(normalizeLongitude(360)).toBe(0);
    expect(normalizeLongitude(-0.1)).toBeCloseTo(359.9, 10);
    expect(normalizeLongitude(720.5)).toBeCloseTo(0.5, 10);
  });
});

describe("rashi boundaries", () => {
  test("uses half-open 30 degree intervals", () => {
    expect(rashiFromLongitude(0).rashi).toBe("Mesha");
    expect(rashiFromLongitude(29.999999).rashi).toBe("Mesha");
    expect(rashiFromLongitude(30).rashi).toBe("Vrishabha");
    expect(rashiFromLongitude(359.999).rashi).toBe("Meena");
  });
});

describe("nakshatra and pada boundaries", () => {
  test("maps exact nakshatra starts", () => {
    expect(nakshatraPada(0).nakshatra).toBe("Ashwini");
    expect(nakshatraPada(NAKSHATRA_SPAN).nakshatra).toBe("Bharani");
    expect(nakshatraPada(NAKSHATRA_SPAN - 1e-10).nakshatra).toBe("Ashwini");
    expect(nakshatraPada(359.999).nakshatra).toBe("Revati");
  });

  test("maps pada boundaries", () => {
    expect(nakshatraPada(0).pada).toBe(1);
    expect(nakshatraPada(PADA_SPAN).pada).toBe(2);
    expect(nakshatraPada(PADA_SPAN * 4 - 1e-10).pada).toBe(4);
  });

  test("assigns Vimshottari lords", () => {
    expect(nakshatraPada(0).lord).toBe("Ketu");
    expect(nakshatraPada(NAKSHATRA_SPAN).lord).toBe("Shukra");
  });
});

describe("whole sign houses", () => {
  test("always returns 1 through 12", () => {
    for (let lagna = 0; lagna < 12; lagna += 1) {
      for (let planet = 0; planet < 12; planet += 1) {
        const house = wholeSignHouse(planet, lagna);
        expect(house).toBeGreaterThanOrEqual(1);
        expect(house).toBeLessThanOrEqual(12);
      }
    }
    expect(wholeSignHouse(3, 3)).toBe(1);
    expect(wholeSignHouse(2, 3)).toBe(12);
  });
});

describe("angular distance", () => {
  test("uses circular distance", () => {
    expect(angularDistance(10, 350)).toBe(20);
  });
});

describe("karana sequence", () => {
  test("maps fixed and repeating karanas", () => {
    expect(karanaName(0)).toBe("Kimstughna");
    expect(karanaName(1)).toBe("Bava");
    expect(karanaName(7)).toBe("Vishti");
    expect(karanaName(8)).toBe("Bava");
    expect(karanaName(57)).toBe("Shakuni");
    expect(karanaName(58)).toBe("Chatushpada");
    expect(karanaName(59)).toBe("Naga");
  });
});

describe("navamsha mapping", () => {
  test("starts movable signs from themselves", () => {
    expect(vargaRashiIndex(0, "D9")).toBe(0);
    expect(vargaRashiIndex(30 / 9, "D9")).toBe(1);
  });

  test("starts fixed signs from the ninth", () => {
    expect(vargaRashiIndex(30, "D9")).toBe(9);
  });

  test("starts dual signs from the fifth", () => {
    expect(vargaRashiIndex(60, "D9")).toBe(6);
  });
});
