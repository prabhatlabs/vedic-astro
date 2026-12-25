import { describe, expect, test } from "bun:test";
import { initWasmEphemeris } from "@vedic-astro/engine/worker";
import { createApi } from "../src/app.ts";
import { DEFAULT_FALLBACK_MODEL, DEFAULT_PRIMARY_MODEL } from "@vedic-astro/interpret";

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

const INSIGHT = {
  title: "Kundli reading",
  summary: "Lagna and Chandra set the natal temperament.",
  insights: [
    {
      topic: "temperament",
      prediction: "The native is traditionally indicated as analytical and observant.",
      timing: "Natal",
      supporting_facts: ["Lagna calculated from the supplied birth data"],
      confidence: "moderate",
    },
  ],
  guidance: ["Read the chart as a traditional indication, not a fixed outcome."],
  cautions: ["Dasha timing should be weighed with natal factors."],
  qualifications: ["Traditional Jyotish interpretation, not a scientific forecast"],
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
  test("POST /v1/insights accepts the same birth payload and returns processed JSON", async () => {
    const app = createApi(() => initWasmEphemeris(), {
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            id: "gen-insight",
            model: DEFAULT_PRIMARY_MODEL,
            choices: [{ message: { content: JSON.stringify(INSIGHT) } }],
            usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    });

    const response = await app.request(
      "/v1/insights",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(CHART_BODY),
      },
      { OPENROUTER_API_KEY: "test-key" },
    );

    expect(response.status).toBe(200);
    const insight = (await response.json()) as {
      product: string;
      title: string;
      insights: Array<{ supporting_facts: string[] }>;
      charts?: unknown;
      grahas?: unknown;
      meta: { served_model: string; requested_models: string[]; prompt_id: string };
    };
    expect(insight.product).toBe("kundli");
    expect(insight.title).toBe("Kundli reading");
    expect(insight.insights[0]?.supporting_facts.length).toBeGreaterThan(0);
    expect(insight.charts).toBeUndefined();
    expect(insight.grahas).toBeUndefined();
    expect(insight.meta.served_model).toBe(DEFAULT_PRIMARY_MODEL);
    expect(insight.meta.requested_models).toEqual([DEFAULT_PRIMARY_MODEL, DEFAULT_FALLBACK_MODEL]);
    expect(insight.meta.prompt_id).toBe("parashari-insight");
  });

  test("POST /v1/insights returns EngineError JSON for invalid birth data", async () => {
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

  test("POST /v1/insights requires an OpenRouter API key", async () => {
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

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: { code: "MISSING_API_KEY", message: "OPENROUTER_API_KEY is required" },
    });
  });
});
