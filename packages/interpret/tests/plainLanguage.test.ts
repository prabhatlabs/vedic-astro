import { beforeAll, describe, expect, test } from "bun:test";
import { initWasmEphemeris } from "@vedic-astro/engine/worker";
import { generateInsightReport } from "../src/generate.ts";
import type { ProductRequest } from "../src/facts.ts";
import type { InsightReport } from "../src/insight.ts";
import { sampleChart } from "./fixture.ts";

beforeAll(async () => {
  await initWasmEphemeris();
});

const SANSKRIT_GRAHAS = /\b(Surya|Chandra|Mangala|Budha|Guru|Shukra|Shani)\b/;
const SANSKRIT_RASHIS =
  /\b(Mesha|Vrishabha|Mithuna|Karka|Simha|Kanya|Tula|Vrishchika|Dhanu|Makara|Kumbha|Meena)\b/;
const JARGON =
  /\b(lagna|nakshatra|pada|dasha|mahadasha|antardasha|pratyantardasha|karaka|shadbala|combust|retrograde|debilitated|exalted|moolatrikona|swakshetra|kendra|trikona|dusthana|rashi|graha|ascendant|lord)\b/i;
const HOUSE_NUMBER =
  /\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|\d+(st|nd|rd|th))\s+house\b/i;
const ISO_DATE = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const HUMAN_DATE = /\b\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\b/;
const DEGREE = /°/;

function proseStrings(report: InsightReport): string[] {
  const out: string[] = [
    report.summary,
    report.tldr.headline,
    ...report.tldr.points.flatMap((item) => [item.topic, item.body]),
    ...report.guidance,
    ...report.cautions,
    ...report.qualifications,
  ];
  for (const section of report.sections) {
    if (section.kind === "overview") out.push(...section.paragraphs);
    else if (section.kind === "ascendant") out.push(...section.subsections.flatMap((item) => [item.title, item.body]));
    else if (section.kind === "planets") out.push(...section.items.map((item) => item.reading));
    else if (section.kind === "dashas") out.push(...section.items.map((item) => item.reading));
    else if (section.kind === "yogas") out.push(...section.items.map((item) => item.effect));
    else if (section.kind === "paragraphs") out.push(...section.items.flatMap((item) => [item.heading ?? "", item.body]));
    else if (section.kind === "subsections") out.push(...section.items.flatMap((item) => [item.title, item.body]));
    // "doshas" readings and "facts" grids are detailed/data views and are
    // intentionally excluded: they carry rule explanations and raw values.
  }
  return out.filter((text) => text.trim().length > 0);
}

function expectPlain(report: InsightReport) {
  for (const text of proseStrings(report)) {
    expect(text, text).not.toMatch(SANSKRIT_GRAHAS);
    expect(text, text).not.toMatch(SANSKRIT_RASHIS);
    expect(text, text).not.toMatch(JARGON);
    expect(text, text).not.toMatch(HOUSE_NUMBER);
    expect(text, text).not.toMatch(ISO_DATE);
    expect(text, text).not.toMatch(HUMAN_DATE);
    expect(text, text).not.toMatch(DEGREE);
  }
  expect(report.tldr.points.length).toBeGreaterThan(0);
  expect(report.sources.length).toBeGreaterThan(0);
  for (const source of report.sources) {
    expect(["classical", "calculation", "modern"]).toContain(source.kind);
    expect(source.detail.trim().length).toBeGreaterThan(20);
  }
}

describe("plain-language guard for every product", () => {
  test("no product prose leaks jargon, house numbers, dates, or degrees, and every product has tldr + sources", async () => {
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
      { product: "horoscope", chart, period: "yearly", year: 2026 },
      { product: "gemstones", chart },
      { product: "baby_name", chart, name: "Prabhat Mishra" },
      { product: "mangal_dosha", chart },
      { product: "kaal_sarp", chart },
      { product: "sade_sati", chart },
      { product: "varshphal", chart, year: 2026 },
      { product: "ask_question", chart, question: "How is my career?" },
      { product: "matching", chart, partner: sampleChart(), gender: "male", partner_gender: "female" },
      { product: "rahukaal", date: "2026-12-25", timezone: "Asia/Kolkata", latitude: 21.2514, longitude: 81.6296 },
      { product: "panchanga_day", date: "2026-12-25", timezone: "Asia/Kolkata", latitude: 21.2514, longitude: 81.6296 },
    ];

    for (const request of requests) {
      const generated = await generateInsightReport(request);
      expectPlain(generated.report);
    }
  });

  test("Mars partnership reading names the six engine positions and notes variation", async () => {
    const generated = await generateInsightReport({ product: "mangal_dosha", chart: sampleChart() });
    const blob = JSON.stringify(generated.report);
    expect(blob).toContain("1, 2, 4, 7, 8, and 12");
    expect(blob.toLowerCase()).toContain("traditions vary");
  });

  test("birth-time uncertainty is summarised without raw engine strings", async () => {
    const chart = sampleChart();
    const unstableChart = {
      ...chart,
      uncertainty: {
        minutes: 5,
        early_utc: chart.birth_input.utc_datetime,
        late_utc: chart.birth_input.utc_datetime,
        unstable: ["early: Lagna rashi Kanya -> Tula"],
      },
    };
    const generated = await generateInsightReport({ product: "kundli", chart: unstableChart });
    const blob = JSON.stringify(generated.report);
    expect(blob).not.toContain("Lagna rashi");
    expect(blob).not.toContain("early:");
    expect(generated.report.cautions.join(" ")).toContain("birth time");
  });
});
