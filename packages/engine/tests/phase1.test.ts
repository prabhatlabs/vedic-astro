import { describe, expect, test } from "bun:test";
import "../src/astronomy/use-native.ts";
import { calculateChart } from "../src/calculation/orchestrator.ts";
import { houseSystemName } from "../src/astronomy/ephemeris.ts";
import { planetaryConditions } from "../src/jyotisha/dignity.ts";
import { vargaRashiIndex } from "../src/jyotisha/varga.ts";
import { rashiFromIndex } from "../src/jyotisha/rashi.ts";
import type { GrahaPosition } from "@vedic-astro/shared";

const BIRTH = {
  date_of_birth: "2000-05-15",
  time_of_birth: "10:30:00",
  timezone: "Asia/Kolkata",
  latitude: 21.2514,
  longitude: 81.6296,
};

function fakeGraha(
  graha: GrahaPosition["graha"],
  longitude: number,
  extras: Partial<GrahaPosition> = {},
): GrahaPosition {
  const rashi_index = Math.floor(longitude / 30);
  return {
    graha,
    longitude,
    latitude: 0,
    distance_au: 1,
    speed_longitude: 1,
    retrograde: false,
    rashi: rashiFromIndex(rashi_index),
    rashi_index,
    degree_in_rashi: longitude - rashi_index * 30,
    degree_split: { degree: 0, minute: 0, second: 0 },
    nakshatra: "Ashwini",
    pada: 1,
    nakshatra_lord: "Ketu",
    ...extras,
  };
}

describe("varga boundaries", () => {
  test("maps D16 movable, fixed, and dual starts", () => {
    expect(vargaRashiIndex(0, "D16")).toBe(0);
    expect(vargaRashiIndex(30 / 16, "D16")).toBe(1);
    expect(vargaRashiIndex(30, "D16")).toBe(4);
    expect(vargaRashiIndex(60, "D16")).toBe(8);
  });

  test("maps D20 and D24 starts and last parts", () => {
    expect(vargaRashiIndex(0, "D20")).toBe(0);
    expect(vargaRashiIndex(30, "D20")).toBe(8);
    expect(vargaRashiIndex(60, "D20")).toBe(4);
    expect(vargaRashiIndex(0, "D24")).toBe(4);
    expect(vargaRashiIndex(30, "D24")).toBe(3);
    expect(vargaRashiIndex(29.999, "D24")).toBe((4 + 23) % 12);
  });

  test("maps D27 element starts", () => {
    expect(vargaRashiIndex(0, "D27")).toBe(0);
    expect(vargaRashiIndex(30, "D27")).toBe(3);
    expect(vargaRashiIndex(60, "D27")).toBe(6);
    expect(vargaRashiIndex(90, "D27")).toBe(9);
  });

  test("maps D30 unequal parts", () => {
    expect(vargaRashiIndex(0, "D30")).toBe(0);
    expect(vargaRashiIndex(5, "D30")).toBe(10);
    expect(vargaRashiIndex(10, "D30")).toBe(8);
    expect(vargaRashiIndex(18, "D30")).toBe(2);
    expect(vargaRashiIndex(25, "D30")).toBe(6);
    expect(vargaRashiIndex(30, "D30")).toBe(1);
    expect(vargaRashiIndex(35, "D30")).toBe(5);
    expect(vargaRashiIndex(42, "D30")).toBe(11);
    expect(vargaRashiIndex(50, "D30")).toBe(9);
    expect(vargaRashiIndex(55, "D30")).toBe(7);
  });

  test("maps D40, D45, and D60 including reverse even signs", () => {
    expect(vargaRashiIndex(0, "D40")).toBe(0);
    expect(vargaRashiIndex(30, "D40")).toBe(6);
    expect(vargaRashiIndex(0, "D45")).toBe(0);
    expect(vargaRashiIndex(30, "D45")).toBe(4);
    expect(vargaRashiIndex(60, "D45")).toBe(8);
    expect(vargaRashiIndex(0, "D60")).toBe(0);
    expect(vargaRashiIndex(0.5, "D60")).toBe(1);
    expect(vargaRashiIndex(30, "D60")).toBe(1);
    expect(vargaRashiIndex(30.5, "D60")).toBe(0);
  });
});

describe("dignity, friendship, and combustion", () => {
  test("labels moolatrikona, node dignity, and combustion", () => {
    const grahas = [
      fakeGraha("Surya", 125),
      fakeGraha("Chandra", 40),
      fakeGraha("Mangala", 5),
      fakeGraha("Budha", 128),
      fakeGraha("Guru", 95),
      fakeGraha("Shukra", 185),
      fakeGraha("Shani", 305),
      fakeGraha("Rahu", 40),
      fakeGraha("Ketu", 220),
    ];
    const conditions = planetaryConditions(grahas);
    expect(conditions.find((item) => item.graha === "Surya")?.dignity).toContain("moolatrikona");
    expect(conditions.find((item) => item.graha === "Budha")?.combust).toBe(true);
    expect(conditions.find((item) => item.graha === "Rahu")?.dignity).toContain("uchcha");
    expect(conditions.find((item) => item.graha === "Ketu")?.dignity).toContain("uchcha");
    expect(conditions.find((item) => item.graha === "Mangala")?.panchadha_relation).toBe("swa");
  });
});

describe("configuration, houses, panchanga, strengths, yogas", () => {
  test("accepts extra ayanamsas and changes sidereal longitudes", () => {
    const lahiri = calculateChart({ birth: BIRTH });
    const raman = calculateChart({ birth: BIRTH, configuration: { ayanamsa: "raman" } });
    expect(raman.configuration.ayanamsa).toBe("raman");
    expect(raman.configuration.ayanamsa_value).not.toBe(lahiri.configuration.ayanamsa_value);
    expect(raman.grahas[0]?.longitude).not.toBe(lahiri.grahas[0]?.longitude);
  });

  test("uses Swiss Sripati house code S", () => {
    expect(houseSystemName("S")).toBe("Sripati");
    const result = calculateChart({ birth: BIRTH, configuration: { house_method: "sripati" } });
    expect(result.house_analysis.method).toBe("sripati");
    expect(result.bhava_chalit.placements).toHaveLength(9);
  });

  test("records daily panchanga sunrise and limb end times", () => {
    const result = calculateChart({ birth: BIRTH });
    expect(result.daily_panchanga.sunrise_utc < result.daily_panchanga.sunset_utc).toBe(true);
    expect(result.daily_panchanga.tithi.ends_at_utc > result.daily_panchanga.sunrise_utc).toBe(true);
    expect(result.daily_panchanga.nakshatra.ends_at_utc > result.daily_panchanga.sunrise_utc).toBe(true);
    expect(result.panchanga.vara.sunrise_utc).toBe(result.daily_panchanga.sunrise_utc);
  });

  test("sums Shadbala components and matches Raman naisargika constants", () => {
    const result = calculateChart({ birth: BIRTH });
    const sun = result.strengths.shadbala.grahas.find((item) => item.graha === "Surya");
    expect(sun?.naisargika).toBe(60);
    expect(sun?.cheshta_in_total).toBe(false);
    for (const item of result.strengths.shadbala.grahas) {
      expect(item.sthana.total).toBeCloseTo(
        item.sthana.ochcha + item.sthana.saptavargaja + item.sthana.ojayugma + item.sthana.kendra + item.sthana.drekkana,
        8,
      );
      const cheshta = item.cheshta_in_total ? item.cheshta : 0;
      expect(item.total).toBeCloseTo(
        item.sthana.total + item.dig + item.kala.total + cheshta + item.naisargika + item.drik,
        8,
      );
      expect(item.required).toBeGreaterThan(0);
    }
    for (const house of result.strengths.bhava_bala.houses) {
      expect(house.total).toBeCloseTo(house.bhavadhipati + house.dig + house.drishti, 8);
    }
  });

  test("emits yoga evidence and statuses", () => {
    const result = calculateChart({ birth: BIRTH });
    const gaja = result.yogas.find((item) => item.rule_id === "gajakesari");
    expect(gaja).toBeTruthy();
    expect(gaja?.version).toBe("1");
    expect(gaja?.evidence.guru_house_from_moon).toBeGreaterThan(0);
    expect(["present", "absent", "indeterminate"]).toContain(gaja!.status);
  });

  test("marks lagna-dependent yogas indeterminate when birth time is unknown", () => {
    const result = calculateChart({
      birth: { ...BIRTH, time_quality: "unknown" },
    });
    expect(result.yogas.find((item) => item.rule_id === "ruchaka")?.status).toBe("indeterminate");
  });
});

describe("Raman Standard Horoscope reconstruction", () => {
  test("reconstructs the published instant and checks naisargika plus required minima", () => {
    const result = calculateChart({
      birth: {
        date_of_birth: "1918-10-16",
        time_of_birth: "08:55:56",
        timezone: "UTC",
        latitude: 13,
        longitude: 77.583333,
      },
      configuration: { ayanamsa: "raman" },
    });
    const sun = result.grahas.find((graha) => graha.graha === "Surya");
    expect(sun).toBeTruthy();
    expect(Math.abs((sun?.longitude ?? 0) - 180.9)).toBeLessThan(0.2);
    expect(result.lagna.rashi).toBe("Makara");
    expect(Math.abs(result.lagna.longitude - 298.45)).toBeLessThan(0.2);

    const byGraha = Object.fromEntries(result.strengths.shadbala.grahas.map((item) => [item.graha, item]));
    expect(byGraha.Surya?.naisargika).toBe(60);
    expect(byGraha.Chandra?.naisargika).toBeCloseTo(51.43, 2);
    expect(byGraha.Shukra?.naisargika).toBeCloseTo(42.86, 2);
    expect(byGraha.Budha?.required).toBe(420);

    expect(byGraha.Surya?.sthana.ochcha).toBeCloseTo(3.0, 1);
    expect(byGraha.Chandra?.sthana.ochcha).toBeCloseTo(32.75, 1);
    expect(byGraha.Budha?.sthana.ochcha).toBeCloseTo(54.5, 1);
    expect(byGraha.Guru?.sthana.ochcha).toBeCloseTo(56.33, 1);
    expect(byGraha.Budha?.sthana.saptavargaja).toBeCloseTo(135, 5);
    expect(byGraha.Guru?.sthana.saptavargaja).toBeCloseTo(71.25, 5);
    expect(byGraha.Shukra?.sthana.saptavargaja).toBeCloseTo(116.25, 5);
    expect(byGraha.Shani?.sthana.saptavargaja).toBeCloseTo(97.5, 5);
    expect(byGraha.Surya?.sthana.ojayugma).toBe(30);
    expect(byGraha.Chandra?.sthana.ojayugma).toBe(15);
    expect(byGraha.Surya?.sthana.kendra).toBe(60);
    expect(byGraha.Guru?.sthana.kendra).toBe(15);
    expect(byGraha.Surya?.kala.paksha).toBeCloseTo(16.54, 1);
    expect(byGraha.Chandra?.kala.paksha).toBeCloseTo(86.92, 1);
    expect(byGraha.Surya?.kala.nathonnatha).toBeCloseTo(48.32, 0);
    expect(byGraha.Shani?.kala.abda).toBe(15);
    expect(byGraha.Budha?.kala.masa).toBe(30);
    expect(byGraha.Budha?.kala.vara).toBe(45);
    expect(byGraha.Chandra?.kala.hora).toBe(60);
    expect(byGraha.Shani?.kala.tribhaga).toBe(60);
    expect(byGraha.Guru?.kala.tribhaga).toBe(60);
    expect(Math.abs((byGraha.Mangala?.cheshta ?? 0) - 22.23)).toBeLessThan(1);
    expect(Math.abs((byGraha.Guru?.cheshta ?? 0) - 35.26)).toBeLessThan(1);
    expect(Math.abs((byGraha.Shani?.cheshta ?? 0) - 21.14)).toBeLessThan(1);
  });
});

describe("birth-time uncertainty", () => {
  test("does not change the primary chart and records unstable placements", () => {
    const primary = calculateChart({ birth: BIRTH });
    const uncertain = calculateChart({
      birth: BIRTH,
      configuration: { uncertainty_minutes: 30 },
    });
    expect(uncertain.lagna.longitude).toBe(primary.lagna.longitude);
    expect(uncertain.uncertainty?.minutes).toBe(30);
    expect(uncertain.uncertainty?.unstable).toBeArray();
  });
});
