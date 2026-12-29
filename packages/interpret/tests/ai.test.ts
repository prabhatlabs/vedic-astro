import { beforeAll, describe, expect, test } from "bun:test";
import { initWasmEphemeris } from "@vedic-astro/engine/worker";
import type { InsightDocument, InsightReport } from "@vedic-astro/shared";
import { answerChartQuestion, polishInsightReport, reviewReportWithAi } from "../src/ai.ts";
import { generateInsightReport } from "../src/generate.ts";
import { lintInsightReport } from "../src/qa.ts";
import { sampleChart } from "./fixture.ts";

beforeAll(async () => {
  await initWasmEphemeris();
});

type FetchInit = RequestInit | undefined;

function fakeFetch(payload: unknown): (input: string | URL | Request, init?: FetchInit) => Promise<Response> {
  return async () =>
    new Response(
      JSON.stringify({
        id: "chatcmpl-test",
        model: "test-model",
        choices: [{ message: { content: typeof payload === "string" ? payload : JSON.stringify(payload) } }],
        usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
      }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
}

async function generatedDocument(product: "kundli" | "career"): Promise<InsightDocument> {
  const generated = await generateInsightReport({ product, chart: sampleChart(), name: "Prabhat Mishra" });
  return { ...generated.report, meta: generated.meta };
}

const ENV = { FREEAI_API_KEY: "test-key" };

describe("optional AI polish (Phase 1 + 3)", () => {
  test("rewrites prose only and labels meta as llm", async () => {
    const document = await generatedDocument("career");
    const polishedReport: InsightReport = structuredClone(document);
    polishedReport.summary = "A gentle summary in very simple words.";
    polishedReport.tldr.headline = "A short and simple version.";
    const result = await polishInsightReport(
      document,
      { style: "simple", length: "short", focus: "career" },
      { env: ENV, fetchImpl: fakeFetch(polishedReport) },
    );
    expect(result.summary).toBe("A gentle summary in very simple words.");
    expect(result.meta.generation_mode).toBe("llm");
    expect(result.meta.served_model).toBe("test-model");
    expect(result.meta.freeai_id).toBe("chatcmpl-test");
    expect(result.meta.requested_models.length).toBeGreaterThan(0);
    const originalPlanets = document.sections.find((section) => section.kind === "planets");
    const polishedPlanets = result.sections.find((section) => section.kind === "planets");
    expect(polishedPlanets?.kind === "planets" ? polishedPlanets.items : []).toEqual(
      originalPlanets?.kind === "planets" ? originalPlanets.items : [],
    );
  });

  test("rejects fact drift in structured data fields", async () => {
    const document = await generatedDocument("career");
    const drifted: InsightReport = structuredClone(document);
    const planets = drifted.sections.find((section) => section.kind === "planets");
    if (planets?.kind === "planets" && planets.items[0]) {
      planets.items[0].house = 99;
    }
    await expect(
      polishInsightReport(document, {}, { env: ENV, fetchImpl: fakeFetch(drifted) }),
    ).rejects.toThrow("Planet data field house changed");
  });

  test("rejects rewrites that introduce jargon in English mode", async () => {
    const document = await generatedDocument("career");
    const bad: InsightReport = structuredClone(document);
    bad.summary = "The lagna lord decides everything here.";
    await expect(
      polishInsightReport(document, {}, { env: ENV, fetchImpl: fakeFetch(bad) }),
    ).rejects.toThrow("AI rewrite failed QA");
  });

  test("requires an API key from the environment", async () => {
    const document = await generatedDocument("career");
    await expect(polishInsightReport(document, {}, { env: {}, fetchImpl: fakeFetch({}) })).rejects.toThrow(
      "FREEAI_API_KEY is required",
    );
  });
});

describe("grounded AI Q&A (Phase 2)", () => {
  test("filters citations to known section titles", async () => {
    const kundli = await generatedDocument("kundli");
    const career = await generatedDocument("career");
    const result = await answerChartQuestion(
      { documents: [kundli, career], question: "How is my career?" },
      {
        env: ENV,
        fetchImpl: fakeFetch({
          answer: "Work is read from your public-life area, the supporting work chart, and your current life phase.",
          citations: ["Work and career", "No Such Section"],
          grounded: true,
        }),
      },
    );
    expect(result.grounded).toBe(true);
    expect(result.citations).toEqual(["Work and career"]);
    expect(result.model).toBe("test-model");
  });

  test("reports ungrounded when the readings do not answer", async () => {
    const kundli = await generatedDocument("kundli");
    const result = await answerChartQuestion(
      { documents: [kundli], question: "What lottery numbers will win?" },
      {
        env: ENV,
        fetchImpl: fakeFetch({
          answer: "This is not indicated in the calculated readings provided.",
          citations: [],
          grounded: false,
        }),
      },
    );
    expect(result.grounded).toBe(false);
    expect(result.citations).toEqual([]);
  });

  test("rejects answers with numbers not present in the readings", async () => {
    const kundli = await generatedDocument("kundli");
    await expect(
      answerChartQuestion(
        { documents: [kundli], question: "How certain is this?" },
        {
          env: ENV,
          fetchImpl: fakeFetch({ answer: "Almost certain, about 99 percent.", citations: ["Overview"], grounded: true }),
        },
      ),
    ).rejects.toThrow("not in the readings");
  });
});

describe("deterministic QA lint and AI review (Phase 0)", () => {
  test("lint flags jargon introduced into prose", async () => {
    const document = await generatedDocument("kundli");
    const bad: InsightReport = structuredClone(document);
    bad.summary = "The lagna lord sits in the 10th house at 12 degrees.";
    const issues = lintInsightReport(bad);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.map((issue) => issue.message).join(" ")).toContain("prose");
  });

  test("generated reports pass lint cleanly", async () => {
    const document = await generatedDocument("kundli");
    expect(lintInsightReport(document)).toEqual([]);
  });

  test("AI review returns deterministic plus model issues", async () => {
    const document = await generatedDocument("career");
    const review = await reviewReportWithAi(document, {
      env: ENV,
      fetchImpl: fakeFetch({ issues: ["One possible contradiction in guidance"] }),
    });
    expect(review.deterministic_issues).toEqual([]);
    expect(review.ai_issues).toEqual(["One possible contradiction in guidance"]);
    expect(review.model).toBe("test-model");
  });
});
