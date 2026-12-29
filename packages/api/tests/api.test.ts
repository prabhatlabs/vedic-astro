import { beforeEach, describe, expect, test } from "bun:test";
import { initWasmEphemeris } from "@vedic-astro/engine/worker";
import { CONTENT_VERSION, PROMPT_VERSION, clearReportCache } from "@vedic-astro/interpret";
import { INSIGHT_SCHEMA_VERSION } from "@vedic-astro/shared";
import { createApi } from "../src/app.ts";

const BIRTH = {
  date_of_birth: "2000-05-15",
  time_of_birth: "10:30:00",
  timezone: "Asia/Kolkata",
  latitude: 21.2514,
  longitude: 81.6296,
};

const CHART_BODY = {
  birth: BIRTH,
  evaluation: {
    date: "2026-12-25",
    time: "12:00:00",
    timezone: "Asia/Kolkata",
  },
};

type InsightDocumentBody = {
  schema_version: string;
  product: string;
  title: string;
  summary: string;
  tldr: { headline: string; points: Array<{ topic: string; body: string }> };
  sources: Array<{ label: string; detail: string; kind: string }>;
  sections: Array<{ id: string; kind: string; title: string }>;
  guidance: string[];
  cautions: string[];
  qualifications: string[];
  meta: {
    generation_mode: string;
    served_model: string | null;
    freeai_id: string | null;
    requested_models: string[];
    prompt_id: string;
    prompt_version: string;
    content_version: string;
    cache_hit: boolean;
  };
  charts?: unknown;
  grahas?: unknown;
  insights?: unknown;
};

describe("calculation API", () => {
  const app = createApi(() => initWasmEphemeris());

  test("GET /health", async () => {
    const response = await app.request("/health");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, service: "vedic-astro-api" });
  });

  test("POST /v1/charts returns D1, strengths, yogas, and Panchanga", async () => {
    const response = await app.request("/v1/charts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(CHART_BODY),
    });

    expect(response.status).toBe(200);
    const chart = (await response.json()) as {
      charts: { D1: { placements: unknown[] } };
      strengths: { shadbala: { grahas: unknown[] } };
      yogas: unknown[];
      daily_panchanga: { kind: string };
      provenance: { library: string };
    };
    expect(chart.charts.D1.placements).toHaveLength(9);
    expect(chart.strengths.shadbala.grahas).toHaveLength(7);
    expect(chart.yogas.length).toBeGreaterThan(0);
    expect(chart.daily_panchanga.kind).toBe("daily_local");
    expect(chart.provenance.library).toBe("swe3wasm");
  });

  test("POST /v1/charts returns EngineError JSON for invalid birth data", async () => {
    const response = await app.request("/v1/charts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        birth: { ...BIRTH, latitude: 120 },
      }),
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: { code: "INVALID_LATITUDE", message: "latitude must be between -90 and 90" },
    });
  });
});

describe("insight API", () => {
  beforeEach(() => {
    clearReportCache();
  });

  test("returns a deterministic sectioned reading without an API key", async () => {
    const app = createApi(() => initWasmEphemeris());
    const response = await app.request(
      "/v1/insights",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(CHART_BODY),
      },
      {},
    );

    expect(response.status).toBe(200);
    const insight = (await response.json()) as InsightDocumentBody;
    expect(insight.schema_version).toBe(INSIGHT_SCHEMA_VERSION);
    expect(insight.product).toBe("kundli");
    expect(insight.title).toBe("Kundli in simple words");
    expect(insight.tldr.headline.length).toBeGreaterThan(10);
    expect(insight.tldr.points.length).toBeGreaterThanOrEqual(5);
    expect(insight.sources.map((source) => source.kind)).toEqual(
      expect.arrayContaining(["classical", "calculation", "modern"]),
    );
    expect(insight.summary.length).toBeGreaterThan(40);
    expect(insight.sections.map((section) => section.id)).toEqual(
      expect.arrayContaining([
        "overview",
        "ascendant",
        "planets",
        "dashas",
        "yogas",
        "doshas",
        "gemstones",
        "panchanga",
      ]),
    );
    expect(insight.charts).toBeUndefined();
    expect(insight.grahas).toBeUndefined();
    expect(insight.insights).toBeUndefined();
    expect(insight.meta.generation_mode).toBe("deterministic");
    expect(insight.meta.served_model).toBeNull();
    expect(insight.meta.freeai_id).toBeNull();
    expect(insight.meta.requested_models).toEqual([]);
    expect(insight.meta.prompt_id).toBe("parashari-insight");
    expect(insight.meta.prompt_version).toBe(PROMPT_VERSION);
    expect(insight.meta.content_version).toBe(CONTENT_VERSION);
    expect(insight.meta.cache_hit).toBe(false);

    const body = JSON.stringify({ ...insight, meta: undefined });
    expect(body).not.toContain("calculation_id");
    expect(body).not.toContain("degree_split");
    expect(body).not.toContain("julian_day");
  });

  test("serves repeat requests from the route cache", async () => {
    const app = createApi(() => initWasmEphemeris());
    const request = () =>
      app.request("/v1/insights", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(CHART_BODY),
      });

    const first = (await (await request()).json()) as InsightDocumentBody;
    const second = (await (await request()).json()) as InsightDocumentBody;
    expect(first.meta.cache_hit).toBe(false);
    expect(second.meta.cache_hit).toBe(true);
    expect(second.sections).toEqual(first.sections);
    expect(second.title).toBe(first.title);

    const sameMinute = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...CHART_BODY,
        evaluation: { ...CHART_BODY.evaluation, time: "12:00:59" },
      }),
    });
    const cached = (await sameMinute.json()) as InsightDocumentBody;
    expect(cached.meta.cache_hit).toBe(true);
    expect(cached.sections).toEqual(first.sections);
  });

  test("renders career and period horoscope products from calculation facts", async () => {
    const app = createApi(() => initWasmEphemeris());

    const careerResponse = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...CHART_BODY, product: "career" }),
    });
    expect(careerResponse.status).toBe(200);
    const career = (await careerResponse.json()) as InsightDocumentBody;
    expect(career.product).toBe("career");
    expect(career.title).toBe("Career in simple words");
    expect(career.sections.some((section) => section.kind === "planets")).toBe(true);
    expect(career.sections.some((section) => section.kind === "dashas")).toBe(true);
    expect(JSON.stringify(career)).toContain("Supporting work chart");
    expect(career.summary).not.toContain("10th house");
    expect(career.tldr.points.length).toBeGreaterThan(0);

    const horoscopeResponse = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...CHART_BODY, product: "horoscope", period: "weekly" }),
    });
    expect(horoscopeResponse.status).toBe(200);
    const horoscope = (await horoscopeResponse.json()) as InsightDocumentBody;
    expect(horoscope.product).toBe("horoscope");
    expect(horoscope.title).toBe("Weekly horoscope in simple words");
    expect(horoscope.sections.some((section) => section.id === "transits")).toBe(true);
    expect(horoscope.sections.some((section) => section.id === "transit_positions")).toBe(true);
  });

  test("returns every kundli section in one bundle and caches it", async () => {
    const app = createApi(() => initWasmEphemeris());
    const request = () =>
      app.request("/v1/insights", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...CHART_BODY,
          native: { name: "Prabhat Mishra", gender: "male" },
          bundle: true,
          year: 2026,
        }),
      });

    const response = await request();
    expect(response.status).toBe(200);
    const bundle = (await response.json()) as {
      kundli: InsightDocumentBody;
      career: InsightDocumentBody;
      love: InsightDocumentBody;
      business: InsightDocumentBody;
      dasha_phal: InsightDocumentBody;
      horoscope: Record<string, InsightDocumentBody>;
    };
    expect(bundle.kundli.product).toBe("kundli");
    expect(bundle.kundli.title).toBe("Prabhat Mishra's Kundli in simple words");
    expect(bundle.kundli.meta.cache_hit).toBe(false);
    expect(bundle.career.product).toBe("career");
    expect(bundle.love.product).toBe("love");
    expect(bundle.business.product).toBe("business");
    expect(bundle.dasha_phal.product).toBe("dasha_phal");
    expect(bundle.horoscope.daily?.product).toBe("horoscope");
    expect(bundle.horoscope.weekly?.product).toBe("horoscope");
    expect(bundle.horoscope.monthly?.product).toBe("horoscope");
    expect(bundle.horoscope.yearly?.product).toBe("horoscope");
    for (const document of [
      bundle.kundli,
      bundle.career,
      bundle.love,
      bundle.business,
      bundle.dasha_phal,
      bundle.horoscope.daily,
      bundle.horoscope.weekly,
      bundle.horoscope.monthly,
      bundle.horoscope.yearly,
    ]) {
      if (!document) continue;
      expect(document.schema_version).toBe(INSIGHT_SCHEMA_VERSION);
      expect(document.tldr.points.length).toBeGreaterThan(0);
      expect(document.sources.length).toBeGreaterThan(0);
      expect(document.meta.generation_mode).toBe("deterministic");
    }

    const cached = (await (await request()).json()) as typeof bundle;
    expect(cached.kundli.meta.cache_hit).toBe(true);
    expect(cached.horoscope.yearly?.meta.cache_hit).toBe(true);
    expect(cached.kundli.sections).toEqual(bundle.kundli.sections);
  });

  test("rejects a non-boolean bundle flag", async () => {
    const app = createApi(() => initWasmEphemeris());
    const response = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...CHART_BODY,
        bundle: "yes",
      }),
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: { code: "INVALID_BUNDLE", message: "bundle must be a boolean" },
    });
  });

  test("uses the supplied native name in the reading", async () => {
    const app = createApi(() => initWasmEphemeris());
    const response = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...CHART_BODY,
        native: { name: "Prabhat Mishra", gender: "male" },
      }),
    });

    expect(response.status).toBe(200);
    const insight = (await response.json()) as InsightDocumentBody;
    expect(insight.title).toBe("Prabhat Mishra's Kundli in simple words");
    expect(JSON.stringify(insight)).toContain("Prabhat Mishra");
  });

  test("rejects an invalid native gender", async () => {
    const app = createApi(() => initWasmEphemeris());
    const response = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...CHART_BODY,
        native: { name: "Prabhat Mishra", gender: "other" },
      }),
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: { code: "INVALID_GENDER", message: "native.gender must be male or female" },
    });
  });

  test("returns EngineError JSON for invalid birth data", async () => {
    const app = createApi(() => initWasmEphemeris());
    const response = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        birth: { ...BIRTH, latitude: 120 },
      }),
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: { code: "INVALID_LATITUDE", message: "latitude must be between -90 and 90" },
    });
  });
});


describe("optional AI endpoints", () => {
  function fakeAiFetch(payload: unknown) {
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

  function fakePolishFetch() {
    return async (_input: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { messages: Array<{ content: string }> };
      const user = body.messages[1]?.content ?? "";
      const report = JSON.parse(user) as Record<string, unknown>;
      report.intro = "A gentle simple summary from AI.";
      return new Response(
        JSON.stringify({
          id: "chatcmpl-test",
          model: "test-model",
          choices: [{ message: { content: JSON.stringify(report) } }],
          usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    };
  }

  test("POST /v1/insights/polish rewrites with the model and labels meta", async () => {
    const app = createApi(() => initWasmEphemeris(), { fetchImpl: fakePolishFetch() });
    const docResponse = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(CHART_BODY),
    });
    const document = await docResponse.json();
    const response = await app.request(
      "/v1/insights/polish",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ document, options: { style: "simple", focus: "career" } }),
      },
      { FREEAI_API_KEY: "test-key" },
    );
    expect(response.status).toBe(200);
    const polished = (await response.json()) as InsightDocumentBody & { guide: { intro: string }; meta: { generation_mode: string; served_model: string | null } };
    expect(polished.guide.intro).toBe("A gentle simple summary from AI.");
    expect(polished.meta.generation_mode).toBe("llm");
    expect(polished.meta.served_model).toBe("test-model");
  });

  test("POST /v1/insights/polish without an API key returns 503", async () => {
    const app = createApi(() => initWasmEphemeris());
    const docResponse = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(CHART_BODY),
    });
    const document = await docResponse.json();
    const response = await app.request("/v1/insights/polish", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ document, options: {} }),
    });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: { code: "MISSING_API_KEY", message: "FREEAI_API_KEY is required" },
    });
  });

  test("POST /v1/insights/ask answers from calculated readings only", async () => {
    const app = createApi(() => initWasmEphemeris(), {
      fetchImpl: fakeAiFetch({
        answer: "Work is read from your public-life area, the supporting work chart, and your current life phase.",
        citations: ["Work and career", "Invented Section"],
        grounded: true,
      }),
    });
    const response = await app.request(
      "/v1/insights/ask",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...CHART_BODY, question: "How is my career?" }),
      },
      { FREEAI_API_KEY: "test-key" },
    );
    expect(response.status).toBe(200);
    const answer = (await response.json()) as { answer: string; citations: string[]; grounded: boolean; model: string };
    expect(answer.answer).toContain("public-life area");
    expect(answer.citations).toEqual(["Work and career"]);
    expect(answer.grounded).toBe(true);
    expect(answer.model).toBe("test-model");
  });

  test("POST /v1/insights/ask rejects an empty question", async () => {
    const app = createApi(() => initWasmEphemeris());
    const response = await app.request("/v1/insights/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...CHART_BODY, question: "  " }),
    });
    expect(response.status).toBe(400);
  });

  test("GET /v1/insights/ai-status reports whether AI is configured", async () => {
    const app = createApi(() => initWasmEphemeris());
    expect(await (await app.request("/v1/insights/ai-status")).json()).toEqual({ available: false });
    expect(await (await app.request("/v1/insights/ai-status", {}, { FREEAI_API_KEY: "k" })).json()).toEqual({ available: true });
  });

  test("POST /v1/insights/ask passes context and history without trusting their numbers", async () => {
    let prompt = "";
    const inner = fakeAiFetch({ answer: "Wait 98765 days.", citations: ["Will I own a home?"], grounded: true });
    const app = createApi(() => initWasmEphemeris(), {
      fetchImpl: async (input, init) => {
        prompt = String(init?.body);
        return inner();
      },
    });
    const ask = (extra: object) =>
      app.request(
        "/v1/insights/ask",
        { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...CHART_BODY, question: "And when?", ...extra }) },
        { FREEAI_API_KEY: "test-key" },
      );
    const response = await ask({ context: "Will I own a home?", history: [{ question: "Earlier one?", answer: "Wait 98765 days." }] });
    expect(response.status).toBe(502);
    expect(prompt).toContain("part of their reading: Will I own a home?");
    expect(prompt).toContain("Earlier question: Earlier one?");
    expect((await ask({ context: 5 })).status).toBe(400);
    expect((await ask({ history: Array(5).fill({ question: "a", answer: "b" }) })).status).toBe(400);
    expect((await ask({ history: [{ question: "a" }] })).status).toBe(400);
  });
});
