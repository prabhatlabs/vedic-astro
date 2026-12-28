import { beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { initWasmEphemeris } from "@vedic-astro/engine/worker";
import { INSIGHT_SCHEMA_VERSION } from "@vedic-astro/shared";
import { clearReportCache, generateInsightReport, reportCacheSize } from "../src/generate.ts";
import { validateInsightReport } from "../src/insight.ts";
import type { ProductRequest } from "../src/facts.ts";
import { sampleChart } from "./fixture.ts";

beforeAll(async () => {
  await initWasmEphemeris();
});

beforeEach(() => {
  clearReportCache();
});

function findSection(report: Awaited<ReturnType<typeof generateInsightReport>>["report"], id: string) {
  return report.sections.find((section) => section.id === id);
}

describe("deterministic structured reports", () => {
  test("kundli report follows the Astrotalk-like section structure", async () => {
    const generated = await generateInsightReport({
      product: "kundli",
      chart: sampleChart(),
      name: "Prabhat Mishra",
    });
    const { report, meta } = generated;

    expect(report.schema_version).toBe(INSIGHT_SCHEMA_VERSION);
    expect(report.product).toBe("kundli");
    expect(report.title).toBe("Prabhat Mishra's Kundli in simple words");
    expect(report.sections.map((section) => section.id)).toEqual([
      "overview",
      "ascendant",
      "nakshatra",
      "planets",
      "yogas",
      "doshas",
      "dashas",
      "gemstones",
      "panchanga",
    ]);

    const ascendant = report.sections.find((section) => section.kind === "ascendant");
    expect(ascendant?.kind === "ascendant" ? ascendant.rashi : null).toBe("Kanya");
    expect(ascendant?.kind === "ascendant" ? ascendant.lord : null).toBe("Budha");
    expect(ascendant?.kind === "ascendant" ? ascendant.subsections.map((item) => item.title) : []).toEqual([
      "Personality",
      "Appearance and energy",
      "Wellbeing",
      "Work",
      "Love and partnership",
    ]);
    expect(report.tldr.headline.length).toBeGreaterThan(10);
    expect(report.tldr.points.length).toBeGreaterThanOrEqual(5);
    expect(report.tldr.points.every((item) => item.topic.trim() && item.body.trim())).toBe(true);
    expect(report.sources.map((source) => source.kind)).toEqual(
      expect.arrayContaining(["classical", "calculation", "modern"]),
    );

    const planets = findSection(report, "planets");
    expect(planets?.kind === "planets" ? planets.items : []).toHaveLength(9);
    const chandra = planets?.kind === "planets" ? planets.items.find((item) => item.graha === "Chandra") : null;
    expect(chandra?.rashi).toBe("Vrishchika");
    expect(chandra?.house).toBe(3);
    expect(chandra?.nakshatra).toBe("Jyeshtha");
    expect(chandra?.pada).toBe(4);

    const dashas = findSection(report, "dashas");
    expect(dashas?.kind === "dashas" ? dashas.items.some((item) => item.current) : false).toBe(true);
    const current = dashas?.kind === "dashas" ? dashas.items.find((item) => item.current) : null;
    expect(current?.lord).toBe("Shukra");
    expect(current?.reading).toContain("sub-phase is ruled by Saturn");

    const gemstones = findSection(report, "gemstones");
    const gems = gemstones?.kind === "gemstones" ? gemstones.items : [];
    expect(gems.map((item) => item.role)).toEqual(["life", "lucky", "fortune"]);
    expect(gems[0]?.gemstone).toBe("Emerald (Panna)");
    expect(gems[1]?.gemstone).toBe("Blue Sapphire (Neelam)");
    expect(gems[2]?.gemstone).toBe("Diamond (Heera)");
    expect(gems.every((item) => item.note.trim().length > 0)).toBe(true);
    expect(gems[1]?.note).toContain("Blue Sapphire");
    expect(gems[1]?.note.toLowerCase()).toContain("trial");

    const doshas = findSection(report, "doshas");
    expect(doshas?.kind === "doshas" ? doshas.items.map((item) => item.key) : []).toEqual([
      "mangal_dosha",
      "kaal_sarp",
      "sade_sati",
    ]);

    expect(meta.generation_mode).toBe("deterministic");
    expect(meta.served_model).toBeNull();
    expect(meta.requested_models).toEqual([]);
    expect(meta.prompt_version).toBe("4.0.0");
    expect(meta.content_version).toBe("2.0.0");
    expect(meta.cache_hit).toBe(false);

    const blob = JSON.stringify(report);
    expect(blob).not.toContain("calculation_id");
    expect(blob).not.toContain("degree_split");
    expect(blob).not.toContain("julian_day");
    expect(validateInsightReport(report, "kundli")).toEqual(report);
  });

  test("reports are deterministic and served from the LRU cache", async () => {
    const request: ProductRequest = {
      product: "career",
      chart: sampleChart(),
      name: "Prabhat Mishra",
    };
    const first = await generateInsightReport(request);
    expect(first.meta.cache_hit).toBe(false);
    expect(reportCacheSize()).toBe(1);

    const second = await generateInsightReport({ ...request, chart: sampleChart() });
    expect(second.meta.cache_hit).toBe(true);
    expect(second.meta.generated_at).toBe(first.meta.generated_at);
    expect(second.report).toEqual(first.report);

    clearReportCache();
    const fresh = await generateInsightReport(request);
    expect(fresh.meta.cache_hit).toBe(false);
    expect(fresh.report).toEqual(first.report);
  });

  test("cache keys include product and native options", async () => {
    const chart = sampleChart();
    const kundli = await generateInsightReport({ product: "kundli", chart, name: "Prabhat" });
    const career = await generateInsightReport({ product: "career", chart, name: "Prabhat" });
    const renamed = await generateInsightReport({ product: "kundli", chart, name: "Another Name" });

    expect(kundli.meta.cache_hit).toBe(false);
    expect(career.meta.cache_hit).toBe(false);
    expect(renamed.meta.cache_hit).toBe(false);
    expect(kundli.report.title).not.toBe(career.report.title);
    expect(renamed.report.title).toContain("Another Name");
    expect(reportCacheSize()).toBe(3);
  });

  test("every product generates a valid report from calculated facts", async () => {
    const chart = sampleChart();
    const requests: ProductRequest[] = [
      { product: "kundli", chart, name: "Prabhat Mishra" },
      { product: "life_report", chart },
      { product: "brihat_kundli", chart },
      { product: "ascendant", chart },
      { product: "career", chart },
      { product: "love", chart },
      { product: "business", chart },
      { product: "exam", chart, exam_at: "2026-06-15T04:00:00Z" },
      { product: "dasha_phal", chart },
      { product: "horoscope", chart, period: "daily" },
      { product: "horoscope", chart, period: "weekly" },
      { product: "horoscope", chart, period: "monthly" },
      { product: "horoscope", chart, period: "yearly", year: 2026 },
      { product: "gemstones", chart },
      { product: "baby_name", chart, name: "Prabhat Mishra" },
      { product: "mangal_dosha", chart },
      { product: "kaal_sarp", chart },
      { product: "sade_sati", chart },
      { product: "varshphal", chart, year: 2026 },
      { product: "ask_question", chart, question: "How is my career?" },
      { product: "matching", chart, partner: sampleChart(), gender: "male", partner_gender: "female" },
      {
        product: "rahukaal",
        date: "2026-12-25",
        timezone: "Asia/Kolkata",
        latitude: 21.2514,
        longitude: 81.6296,
      },
      {
        product: "panchanga_day",
        date: "2026-12-25",
        timezone: "Asia/Kolkata",
        latitude: 21.2514,
        longitude: 81.6296,
      },
    ];

    for (const request of requests) {
      const generated = await generateInsightReport(request);
      expect(generated.report.product).toBe(request.product);
      expect(generated.report.sections.length).toBeGreaterThan(0);
      expect(generated.report.guidance.length).toBeGreaterThan(0);
      expect(generated.report.cautions.length).toBeGreaterThan(0);
      expect(generated.report.qualifications.length).toBeGreaterThan(0);
      expect(() => validateInsightReport(generated.report, request.product)).not.toThrow();
      const blob = JSON.stringify(generated.report);
      expect(blob).not.toContain("calculation_id");
      expect(blob).not.toContain("degree_split");
      expect(blob).not.toContain("julian_day");
    }
  });

  test("product reports stay scoped to their topic", async () => {
    const chart = sampleChart();
    const career = await generateInsightReport({ product: "career", chart });
    expect(JSON.stringify(career.report)).toContain("Supporting work chart");
    expect(career.report.summary).not.toContain("10th house");
    expect(career.report.sections.some((section) => section.kind === "gemstones")).toBe(false);

    const love = await generateInsightReport({ product: "love", chart });
    expect(JSON.stringify(love.report)).toContain("Supporting inner chart");
    expect(love.report.sections.some((section) => section.id === "doshas")).toBe(true);

    const dasha = await generateInsightReport({ product: "dasha_phal", chart });
    const dashaSection = findSection(dasha.report, "dashas");
    expect(dashaSection?.kind === "dashas" ? dashaSection.items.length : 0).toBeGreaterThan(0);
    expect(JSON.stringify(dasha.report)).toContain("shorter inner phase");

    const gemstones = await generateInsightReport({ product: "gemstones", chart });
    expect(gemstones.report.sections.some((section) => section.kind === "gemstones")).toBe(true);
    expect(JSON.stringify(gemstones.report)).toContain("How these stones are chosen");

    const baby = await generateInsightReport({ product: "baby_name", chart, name: "Prabhat Mishra" });
    const facts = findSection(baby.report, "nama_akshara");
    expect(facts?.kind === "facts" ? facts.items.some((item) => item.label === "Recommended syllable") : false).toBe(
      true,
    );

    const matching = await generateInsightReport({
      product: "matching",
      chart,
      partner: sampleChart(),
    });
    expect(matching.report.title).toBe("Marriage compatibility in simple words");
    expect(matching.report.summary).toContain("out of 36");

    const rahukaal = await generateInsightReport({
      product: "rahukaal",
      date: "2026-12-25",
      timezone: "Asia/Kolkata",
      latitude: 21.2514,
      longitude: 81.6296,
    });
    expect(rahukaal.report.sections.map((section) => section.id)).toEqual([
      "overview",
      "day_windows",
      "daily_panchanga",
    ]);
  });
});
