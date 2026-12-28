import { beforeEach, describe, expect, test } from "bun:test";
import { initWasmEphemeris } from "@vedic-astro/engine/worker";
import { clearReportCache } from "@vedic-astro/interpret";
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
    expect(insight.title).toBe("Kundli Reading");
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
    expect(insight.meta.prompt_version).toBe("3.0.0");
    expect(insight.meta.content_version).toBe("1.0.0");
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
    expect(career.title).toBe("Career Reading");
    expect(career.sections.some((section) => section.kind === "planets")).toBe(true);
    expect(career.sections.some((section) => section.kind === "dashas")).toBe(true);
    expect(JSON.stringify(career)).toContain("D10 Dashamsa");
    expect(JSON.stringify(career)).toContain("10th house");

    const horoscopeResponse = await app.request("/v1/insights", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...CHART_BODY, product: "horoscope", period: "weekly" }),
    });
    expect(horoscopeResponse.status).toBe(200);
    const horoscope = (await horoscopeResponse.json()) as InsightDocumentBody;
    expect(horoscope.product).toBe("horoscope");
    expect(horoscope.title).toBe("Weekly Horoscope");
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
    expect(bundle.kundli.title).toBe("Prabhat Mishra's Kundli Reading");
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
    expect(insight.title).toBe("Prabhat Mishra's Kundli Reading");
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
