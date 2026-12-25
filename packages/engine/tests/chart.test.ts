import { describe, expect, test } from "bun:test";
import "../src/astronomy/use-native.ts";
import sweph from "sweph";
import { calculateChart } from "../src/calculation/orchestrator.ts";
import { NAKSHATRA_SPAN } from "../src/constants.ts";
import { normalizeLongitude } from "../src/math/angles.ts";

const BIRTH = {
  date_of_birth: "2000-05-15",
  time_of_birth: "10:30:00",
  timezone: "Asia/Kolkata",
  latitude: 21.2514,
  longitude: 81.6296,
};

function chart() {
  return calculateChart({
    birth: BIRTH,
    evaluation: {
      date: "2026-12-25",
      time: "12:00:00",
      timezone: "Asia/Kolkata",
    },
  });
}

describe("raw chart output", () => {
  test("includes remaining Phase 1 calculation modules", () => {
    const result = chart();
    expect(result.charts.D1.placements).toHaveLength(9);
    expect(result.charts.D60.placements).toHaveLength(9);
    expect(result.transits?.grahas).toHaveLength(9);
    expect(result.transits?.aspects.length).toBeGreaterThan(0);
    expect(result.strengths.shadbala.grahas).toHaveLength(7);
    expect(result.strengths.bhava_bala.houses).toHaveLength(12);
    expect(result.yogas.length).toBeGreaterThan(0);
    expect(result.bhava_chalit.cusps).toHaveLength(12);
    expect(result.daily_panchanga.kind).toBe("daily_local");
  });

  test("keeps Ketu opposite Rahu", () => {
    const result = chart();
    const rahu = result.grahas.find((graha) => graha.graha === "Rahu");
    const ketu = result.grahas.find((graha) => graha.graha === "Ketu");
    expect(rahu && ketu).toBeTruthy();
    const delta = Math.abs(normalizeLongitude(ketu!.longitude - rahu!.longitude) - 180);
    expect(delta).toBeLessThan(1e-9);
  });

  test("matches Swiss Ephemeris sidereal longitudes", () => {
    const result = chart();
    sweph.set_ephe_path(`${import.meta.dir}/../ephe`);
    sweph.set_sid_mode(sweph.constants.SE_SIDM_LAHIRI, 0, 0);
    const flags =
      sweph.constants.SEFLG_SWIEPH | sweph.constants.SEFLG_SPEED | sweph.constants.SEFLG_SIDEREAL;
    const sun = sweph.calc_ut(result.time.julian_day_ut, sweph.constants.SE_SUN, flags);
    const moon = sweph.calc_ut(result.time.julian_day_ut, sweph.constants.SE_MOON, flags);
    const engineSun = result.grahas.find((graha) => graha.graha === "Surya");
    const engineMoon = result.grahas.find((graha) => graha.graha === "Chandra");
    expect(engineSun?.longitude).toBeCloseTo(normalizeLongitude(sun.data[0]), 8);
    expect(engineMoon?.longitude).toBeCloseTo(normalizeLongitude(moon.data[0]), 8);
  });

  test("panchanga tithi and yoga follow elongation formulas", () => {
    const result = chart();
    const sun = result.grahas.find((graha) => graha.graha === "Surya")!;
    const moon = result.grahas.find((graha) => graha.graha === "Chandra")!;
    const elongation = normalizeLongitude(moon.longitude - sun.longitude);
    const yoga = normalizeLongitude(moon.longitude + sun.longitude);
    expect(result.panchanga.tithi.number).toBe(Math.floor(elongation / 12) + 1);
    expect(result.panchanga.yoga.number).toBe(Math.floor(yoga / NAKSHATRA_SPAN) + 1);
  });

  test("dasha subperiods cover their clipped parents", () => {
    const result = chart();
    for (const md of result.dashas.mahadashas) {
      const ads = md.antardashas ?? [];
      expect(ads.length).toBeGreaterThan(0);
      expect(ads[0]?.start).toBe(md.start);
      expect(ads.at(-1)?.end).toBe(md.end);
      for (const ad of ads) {
        const pds = ad.pratyantardashas ?? [];
        expect(pds[0]?.start).toBe(ad.start);
        expect(pds.at(-1)?.end).toBe(ad.end);
        const pdDays = pds.reduce((sum, pd) => sum + pd.duration_days, 0);
        expect(pdDays).toBeCloseTo(ad.duration_days, 5);
      }
      const adDays = ads.reduce((sum, ad) => sum + ad.duration_days, 0);
      expect(adDays).toBeCloseTo(md.duration_days, 5);
    }
  });

  test("records provenance and explicit configuration", () => {
    const result = chart();
    expect(result.configuration.ayanamsa).toBe("lahiri");
    expect(result.configuration.node_mode).toBe("mean");
    expect(result.configuration.house_method).toBe("whole_sign");
    expect(result.configuration.dasha_year_convention).toBe("savana_360");
    expect(result.provenance.library).toBe("sweph");
    expect(result.birth_input.utc_datetime).toBe("2000-05-15T05:00:00Z");
  });
});
