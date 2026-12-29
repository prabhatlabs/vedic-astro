import { beforeAll, describe, expect, test } from "bun:test";
import { calculateChart, initWasmEphemeris } from "@vedic-astro/engine/worker";
import { GUIDE_CATEGORY_IDS, NAKSHATRAS, type ChartResult, type InsightDocument, type InsightGuide } from "@vedic-astro/shared";
import { answerChartQuestion, polishInsightReport } from "../src/ai.ts";
import { generateInsightReport } from "../src/generate.ts";
import { buildHoroscopeGuide } from "../src/guide/index.ts";
import { validateInsightReport } from "../src/insight.ts";
import { BIRTH_STAR_READINGS, DAY_QUALITY_READINGS, HALF_DAY_READINGS, LUNAR_DAY_READINGS, WEEKDAY_READINGS } from "../src/knowledge/guide/personality.ts";
import { HELPFUL_COMBINATIONS, PLANET_TRAITS, SIGN_TRAITS } from "../src/knowledge/guide/traits.ts";
import { KARANA_PROFILES, NITYA_YOGA_PROFILES, TITHI_PROFILES } from "../src/knowledge/panchanga.ts";
import { assertNoFactDrift, collectGuideStrings, findGuideJargon, lintInsightReport } from "../src/qa.ts";
import { analyzeChart } from "../src/reading.ts";
import { sampleChart } from "./fixture.ts";

const EVAL = "2026-12-29T06:00:00Z";

function chartFor(date: string, time = "10:30:00"): ChartResult {
  return calculateChart({
    birth: { date_of_birth: date, time_of_birth: time, timezone: "Asia/Kolkata", latitude: 22.08, longitude: 82.15 },
    evaluation: { date: "2026-12-29", time: "11:30:00", timezone: "Asia/Kolkata" },
  });
}

async function doc(chart: ChartResult): Promise<InsightDocument> {
  const { report, meta } = await generateInsightReport({ product: "kundli", chart, evaluation_utc: EVAL, name: "Chandra Shukla" });
  return { ...report, meta };
}

const answers = (guide: InsightGuide) => guide.categories.flatMap((c) => c.answers);

function echoFetch(edit: (payload: any) => unknown) {
  return async (_input: string | URL | Request, init?: RequestInit) => {
    const user = JSON.parse(String(init?.body)).messages[1].content as string;
    return Response.json({ id: "x", model: "m", choices: [{ message: { content: JSON.stringify(edit(user)) } }] });
  };
}
const ENV = { FREEAI_API_KEY: "k" };

beforeAll(async () => {
  await initWasmEphemeris();
});

describe("guide knowledge", () => {
  test("covers every weekday, star, lunar day, karana and nitya yoga", () => {
    expect(WEEKDAY_READINGS).toHaveLength(7);
    for (const n of NAKSHATRAS) expect(BIRTH_STAR_READINGS[n]).toBeTruthy();
    for (const t of TITHI_PROFILES) expect(LUNAR_DAY_READINGS[t.name]).toBeTruthy();
    for (const k of KARANA_PROFILES) expect(HALF_DAY_READINGS[k.name]).toBeTruthy();
    for (const y of NITYA_YOGA_PROFILES) expect(DAY_QUALITY_READINGS[y.name]).toBeTruthy();
  });

  test("contains no jargon", () => {
    const texts = [
      ...WEEKDAY_READINGS.map((w) => w.body),
      ...[BIRTH_STAR_READINGS, LUNAR_DAY_READINGS, HALF_DAY_READINGS, DAY_QUALITY_READINGS].flatMap((r) => Object.values(r)),
      ...[...Object.values(PLANET_TRAITS), ...Object.values(SIGN_TRAITS)].flatMap((r) => Object.values(r)),
      ...Object.values(HELPFUL_COMBINATIONS).flatMap((i) => [i.title, i.body]),
    ];
    expect(texts.filter((t) => findGuideJargon(t))).toEqual([]);
  });
});

describe("life guide", () => {
  const dates = ["1938-02-11", "1962-07-04", "1975-11-23", "1984-05-09", "1990-09-17", "1996-01-30", "2003-04-20", "2012-08-08", "2024-03-03"];

  test("answers all 15 questions in plain language with valid timing", async () => {
    const verdicts = new Set<string>();
    for (const [i, date] of dates.entries()) {
      const report = await doc(chartFor(date, `${String(i * 2 + 3).padStart(2, "0")}:15:00`));
      const guide = report.guide!;
      expect(guide.readings).toHaveLength(5);
      expect(guide.categories.map((c) => c.id)).toEqual([...GUIDE_CATEGORY_IDS]);
      expect(new Set(answers(guide).map((a) => a.id)).size).toBe(15);
      expect(lintInsightReport(report).filter((issue) => issue.field === "guide")).toEqual([]);
      expect(collectGuideStrings(guide).join(" ")).not.toMatch(/undefined|NaN/);
      expect(validateInsightReport(report, "kundli").guide).toEqual(guide);
      for (const a of answers(guide)) {
        verdicts.add(a.verdict);
        for (const t of a.timing) {
          expect(Date.parse(t.start)).toBeLessThan(Date.parse(t.end));
          if (!["hardest_phase", "doshas"].includes(a.id)) expect(Date.parse(t.start)).toBeGreaterThanOrEqual(Date.parse(EVAL));
        }
      }
    }
    expect(verdicts.size).toBeGreaterThan(25);
  });

  test("falls back gracefully without upcoming periods or transits", async () => {
    const chart = sampleChart();
    const { report } = await generateInsightReport({ product: "kundli", chart: { ...chart, dashas: { ...chart.dashas, mahadashas: [] } }, evaluation_utc: EVAL });
    const growth = answers(report.guide!).find((a) => a.id === "career_growth")!;
    expect(growth.timing).toEqual([]);
    expect(growth.paragraphs[0]).toContain("No particular period");
    expect(buildHoroscopeGuide(analyzeChart(chart), "daily").intro).toContain("not available");
  });

  test("horoscope guides are plain for every period", async () => {
    const chart = chartFor("1990-09-17");
    for (const period of ["daily", "weekly", "monthly", "yearly"] as const) {
      const { report } = await generateInsightReport({ product: "horoscope", chart, period, evaluation_utc: EVAL });
      expect(report.guide!.readings.length).toBeGreaterThanOrEqual(4);
      expect(lintInsightReport(report).filter((issue) => issue.field === "guide")).toEqual([]);
    }
  });

  test("rejects malformed guides and drift", async () => {
    const report = await doc(sampleChart());
    const bad = structuredClone(report);
    answers(bad.guide!)[0]!.timing = [{ label: "x", start: "2030-01-01", end: "2029-01-01" }];
    expect(() => validateInsightReport(bad, "kundli")).toThrow("valid start and end");
    const drifted = structuredClone(report);
    answers(drifted.guide!)[0]!.basis = ["changed"];
    expect(() => assertNoFactDrift(report, drifted)).toThrow("Guide data changed");
  });
});

describe("guide AI", () => {
  test("polishes only guide prose and keeps locked data", async () => {
    const report = await doc(sampleChart());
    const result = await polishInsightReport(report, {}, {
      env: ENV,
      fetchImpl: echoFetch((user) => {
        expect(user).not.toContain("basis");
        return { ...JSON.parse(user), intro: "A warmer introduction." };
      }),
    });
    expect(result.guide!.intro).toBe("A warmer introduction.");
    expect(answers(result.guide!)[0]!.basis).toEqual(answers(report.guide!)[0]!.basis);
    expect(result.sections).toEqual(validateInsightReport(report, "kundli").sections);
  });

  test("rejects structural changes, new numbers and jargon", async () => {
    const report = await doc(sampleChart());
    const run = (patch: object) =>
      polishInsightReport(report, {}, { env: ENV, fetchImpl: echoFetch((user) => ({ ...JSON.parse(user), ...patch })) });
    await expect(run({ readings: [] })).rejects.toThrow("Guide structure changed");
    await expect(run({ intro: "Wait 47 days." })).rejects.toThrow("New number");
    await expect(run({ intro: "Saturn is kind to you." })).rejects.toThrow("AI rewrite failed QA");
  });

  test("grounds questions in guide answers", async () => {
    const report = await doc(sampleChart());
    const result = await answerChartQuestion({ documents: [report], question: "Will I own a home?" }, {
      env: ENV,
      fetchImpl: echoFetch((user) => {
        expect(user).toContain("Q: Will I own a home?");
        return { answer: "It looks possible.", citations: ["Will I own a home?"], grounded: true };
      }),
    });
    expect(result.grounded).toBe(true);
  });
});
