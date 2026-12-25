import { describe, expect, test } from "bun:test";
import { buildProductPayload } from "../src/facts.ts";
import { sampleChart } from "./fixture.ts";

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
