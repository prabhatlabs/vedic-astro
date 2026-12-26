import { describe, expect, test } from "bun:test";
import "../src/astronomy/use-native.ts";
import { calculateChart } from "../src/calculation/orchestrator.ts";
import { calculateDayWindows } from "../src/jyotisha/day-windows.ts";
import { calculateKaalSarp, calculateMangalDosha } from "../src/jyotisha/dosha.ts";
import { calculateMatching } from "../src/jyotisha/matching.ts";
import { babyNameSyllable, matchNamaAkshara } from "../src/jyotisha/names.ts";
import { calculatePeriodTransits } from "../src/jyotisha/period-transits.ts";
import { calculateSadeSati } from "../src/jyotisha/sade-sati.ts";
import { calculateVarshphal, solarReturnErrorArc } from "../src/jyotisha/varshphal.ts";

const BIRTH = {
  date_of_birth: "2003-04-20",
  time_of_birth: "17:35:00",
  timezone: "Asia/Kolkata",
  latitude: 22.130416,
  longitude: 81.87079,
};

const PARTNER = {
  date_of_birth: "2001-11-08",
  time_of_birth: "06:15:00",
  timezone: "Asia/Kolkata",
  latitude: 28.6139,
  longitude: 77.209,
};

describe("catalog calculators", () => {
  test("records mangal dosha and kaal sarp from chart facts", () => {
    const chart = calculateChart({ birth: BIRTH });
    const mangal = calculateMangalDosha(chart);
    const kaal = calculateKaalSarp(chart);
    expect(["present", "absent", "cancelled", "indeterminate"]).toContain(mangal.status);
    expect(mangal.houses_from_lagna).toBeGreaterThanOrEqual(1);
    expect(["present", "absent", "indeterminate"]).toContain(kaal.status);
  });

  test("scores ashtakoot out of 36 and compares mangal status", () => {
    const native = calculateChart({ birth: BIRTH });
    const partner = calculateChart({ birth: PARTNER });
    const matching = calculateMatching(native, partner);
    expect(matching.max).toBe(36);
    expect(matching.kootas).toHaveLength(8);
    expect(matching.total).toBeGreaterThanOrEqual(0);
    expect(matching.total).toBeLessThanOrEqual(36);
  });

  test("returns the Chandra pada syllable", () => {
    const chart = calculateChart({ birth: BIRTH });
    const moon = chart.grahas.find((graha) => graha.graha === "Chandra")!;
    const name = babyNameSyllable(moon.nakshatra, moon.pada);
    expect(name.syllable.length).toBeGreaterThan(0);
    expect(name.nakshatra).toBe("Jyeshtha");
    expect(matchNamaAkshara("Yuvraj", name.syllable)).toBe("matches");
    expect(matchNamaAkshara("Prabhat", name.syllable)).toBe("does_not_match");
  });

  test("computes Rahu Kaal inside local daylight", () => {
    const windows = calculateDayWindows({
      date: "2026-12-25",
      timezone: "Asia/Kolkata",
      latitude: 22.130416,
      longitude: 81.87079,
    });
    const rahu = windows.windows.find((item) => item.name === "rahu_kaal");
    expect(rahu).toBeTruthy();
    expect(rahu!.start_utc >= windows.sunrise_utc).toBe(true);
    expect(rahu!.end_utc <= windows.sunset_utc).toBe(true);
  });

  test("finds a solar return near the natal Sun longitude", () => {
    const chart = calculateChart({ birth: BIRTH });
    const annual = calculateVarshphal(chart, 2026);
    expect(annual.year).toBe(2026);
    expect(annual.chart.lagna.rashi).toBeString();
    expect(solarReturnErrorArc(chart, 2026)).toBeLessThan(0.05);
  });

  test("builds period transit snapshots and sade sati status", () => {
    const chart = calculateChart({ birth: BIRTH });
    const transits = calculatePeriodTransits(chart, "weekly", "2026-12-25T06:30:00Z");
    expect(transits.snapshots).toHaveLength(2);
    expect(transits.snapshots[0]?.grahas).toHaveLength(9);
    const sade = calculateSadeSati(chart, "2026-12-25T06:30:00Z");
    expect(sade.moon_rashi).toBe("Vrishchika");
    expect(sade.periods.length).toBeGreaterThan(0);
  });
});
