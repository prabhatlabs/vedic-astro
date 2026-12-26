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

  test("POST /v1/insights accepts career and horoscope with period", async () => {
    const captured: string[] = [];
    const app = createApi(() => initWasmEphemeris(), {
      fetchImpl: async (_input, init) => {
        captured.push(String(init?.body ?? ""));
        return new Response(
          JSON.stringify({
            id: "gen-insight",
            model: DEFAULT_PRIMARY_MODEL,
            choices: [{ message: { content: JSON.stringify(INSIGHT) } }],
            usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    });

    const career = await app.request(
      "/v1/insights",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...CHART_BODY, product: "career" }),
      },
      { OPENROUTER_API_KEY: "test-key" },
    );
    expect(career.status).toBe(200);
    expect(((await career.json()) as { product: string }).product).toBe("career");
    expect(captured[0]).toContain("tenth_house");
    expect(captured[0]).toContain("d10_lagna");

    const horoscope = await app.request(
      "/v1/insights",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...CHART_BODY, product: "horoscope", period: "weekly" }),
      },
      { OPENROUTER_API_KEY: "test-key" },
    );
    expect(horoscope.status).toBe(200);
    expect(((await horoscope.json()) as { product: string }).product).toBe("horoscope");
    expect(captured[1]).toContain("period_transits");
    expect(captured[1]).toContain("\\\"period\\\":\\\"weekly\\\"");
    expect(captured[1]).toContain("Kanya");
  });

  test("POST /v1/insights returns every kundli section in one bundle", async () => {
    let calls = 0;
    const app = createApi(() => initWasmEphemeris(), {
      fetchImpl: async () => {
        calls += 1;
        return new Response(
          JSON.stringify({
            id: "gen-insight",
            model: DEFAULT_PRIMARY_MODEL,
            choices: [{ message: { content: JSON.stringify(INSIGHT) } }],
            usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    });

    const response = await app.request(
      "/v1/insights",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...CHART_BODY,
          native: { name: "Prabhat Mishra", gender: "male" },
          bundle: true,
          year: 2026,
        }),
      },
      { OPENROUTER_API_KEY: "test-key" },
    );

    expect(response.status).toBe(200);
    const bundle = (await response.json()) as {
      kundli: { product: string };
      career: { product: string };
      love: { product: string };
      business: { product: string };
      dasha_phal: { product: string };
      horoscope: Record<string, { product: string }>;
    };
    expect(bundle.kundli.product).toBe("kundli");
    expect(bundle.career.product).toBe("career");
    expect(bundle.love.product).toBe("love");
    expect(bundle.business.product).toBe("business");
    expect(bundle.dasha_phal.product).toBe("dasha_phal");
    expect(bundle.horoscope.daily?.product).toBe("horoscope");
    expect(bundle.horoscope.weekly?.product).toBe("horoscope");
    expect(bundle.horoscope.monthly?.product).toBe("horoscope");
    expect(bundle.horoscope.yearly?.product).toBe("horoscope");
    expect(calls).toBe(9);
  });

  test("POST /v1/insights rejects a non-boolean bundle flag", async () => {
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

  test("POST /v1/insights accepts native name and gender", async () => {
    let captured = "";
    const app = createApi(() => initWasmEphemeris(), {
      fetchImpl: async (_input, init) => {
        captured = String(init?.body ?? "");
        return new Response(
          JSON.stringify({
            id: "gen-insight",
            model: DEFAULT_PRIMARY_MODEL,
            choices: [{ message: { content: JSON.stringify(INSIGHT) } }],
            usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      },
    });

    const response = await app.request(
      "/v1/insights",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...CHART_BODY,
          native: { name: "Prabhat Mishra", gender: "male" },
        }),
      },
      { OPENROUTER_API_KEY: "test-key" },
    );

    expect(response.status).toBe(200);
    expect(captured).toContain("Prabhat Mishra");
    expect(captured).toContain("male");
    expect(captured).toContain("nama_akshara");
  });

  test("POST /v1/insights rejects an invalid native gender", async () => {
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
