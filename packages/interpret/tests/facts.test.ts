import { beforeAll, describe, expect, test } from "bun:test";
import { initWasmEphemeris } from "@vedic-astro/engine/worker";
import { buildProductPayload } from "../src/facts.ts";
import { sampleChart } from "./fixture.ts";

beforeAll(async () => {
  await initWasmEphemeris();
});

describe("product facts", () => {
  test("career payload includes dosha facts and compact natal data", () => {
    const payload = buildProductPayload({ product: "career", chart: sampleChart() });
    expect(payload.product).toBe("career");
    expect(payload.natal?.lagna.rashi).toBe("Kanya");
    expect(payload.facts.mangal_dosha).toBeTruthy();
    expect(JSON.stringify(payload).includes("\n")).toBe(false);
  });

  test("matching payload keeps the calculated guna score", () => {
    const payload = buildProductPayload({
      product: "matching",
      chart: sampleChart(),
      partner: sampleChart(),
    });
    const matching = payload.facts.matching as { total: number; max: number };
    expect(matching.max).toBe(36);
    expect(matching.total).toBeGreaterThanOrEqual(0);
  });

  test("career payload records the tenth house and current dasha", () => {
    const payload = buildProductPayload({ product: "career", chart: sampleChart() });
    expect(payload.facts.d10_lagna).toBe("Makara");
    expect((payload.facts.dasha as { focus: { mahadasha: { lord: string } } }).focus.mahadasha.lord).toBe("Shukra");
  });

  test("baby name and varshphal payloads keep calculated facts", () => {
    const chart = sampleChart();
    const names = buildProductPayload({ product: "baby_name", chart });
    expect((names.facts.baby_name as { syllable: string }).syllable).toBe("Yu");
    const annual = buildProductPayload({ product: "varshphal", chart, year: 2026 });
    expect((annual.facts.varshphal as { year: number }).year).toBe(2026);
  });

  test("business payload contains only houses 2, 7, 10, 11, D10, and dasha", () => {
    const payload = buildProductPayload({ product: "business", chart: sampleChart() });
    expect(Object.keys(payload.facts).sort()).toEqual([
      "d10_lagna",
      "dasha",
      "eleventh_house",
      "second_house",
      "seventh_house",
      "tenth_house",
    ]);
    expect(payload.facts.second_house).toEqual({ house: 2, analysis: null, occupants: [] });
    expect(payload.facts.seventh_house).toEqual({ house: 7, analysis: null, occupants: [] });
    expect(payload.facts.tenth_house).toEqual({ house: 10, analysis: null, occupants: [] });
    expect(payload.facts.eleventh_house).toEqual({ house: 11, analysis: null, occupants: [] });
    expect(payload.facts.d10_lagna).toBe("Makara");
    expect((payload.facts.dasha as { focus: { mahadasha: { lord: string } } }).focus.mahadasha.lord).toBe("Shukra");
  });

  test("horoscope payload includes natal Moon, Lagna, and period snapshots", () => {
    const payload = buildProductPayload({
      product: "horoscope",
      chart: sampleChart(),
      period: "weekly",
      evaluation_utc: "2026-12-25T07:03:02.186Z",
    });
    expect(payload.facts.lagna).toEqual({ rashi: "Kanya", nakshatra: "Chitra", pada: 1 });
    expect(payload.facts.moon).toEqual({
      rashi: "Vrishchika",
      nakshatra: "Jyeshtha",
      pada: 4,
      house: 3,
    });
    const transits = payload.facts.period_transits as {
      period: string;
      snapshots: Array<{ label: string; grahas: Array<{ house_from_lagna: number; house_from_moon: number }> }>;
    };
    expect(transits.period).toBe("weekly");
    expect(transits.snapshots.map((snapshot) => snapshot.label)).toEqual(["start", "end"]);
    expect(transits.snapshots[0]?.grahas[0]?.house_from_lagna).toBeGreaterThan(0);
    expect(transits.snapshots[0]?.grahas[0]?.house_from_moon).toBeGreaterThan(0);
  });

  test("kundli payload includes native identity and nama-akshara", () => {
    const payload = buildProductPayload({
      product: "kundli",
      chart: sampleChart(),
      name: "Prabhat Mishra",
      gender: "male",
    });
    expect(payload.facts.native).toEqual({ name: "Prabhat Mishra", gender: "male" });
    expect(payload.facts.nama_akshara).toEqual({
      nakshatra: "Jyeshtha",
      pada: 4,
      syllable: "Yu",
      given_name: "Prabhat Mishra",
      match: "does_not_match",
    });
  });

  test("rahukaal can run from date and place alone", () => {
    const payload = buildProductPayload({
      product: "rahukaal",
      date: "2026-12-25",
      timezone: "Asia/Kolkata",
      latitude: 22.130416,
      longitude: 81.87079,
    });
    expect(payload.natal).toBeUndefined();
    expect(payload.facts.day).toBeTruthy();
  });
});
