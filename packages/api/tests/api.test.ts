import { describe, expect, test } from "bun:test";
import { initWasmEphemeris } from "@vedic-astro/engine/worker";
import { createApi } from "../src/app.ts";

const BIRTH = {
  date_of_birth: "2000-05-15",
  time_of_birth: "10:30:00",
  timezone: "Asia/Kolkata",
  latitude: 21.2514,
  longitude: 81.6296,
};

const app = createApi(() => initWasmEphemeris());

describe("calculation API", () => {
  test("GET /health", async () => {
    const response = await app.request("/health");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, service: "vedic-astro-api" });
  });

  test("POST /v1/charts returns D1, strengths, yogas, and Panchanga", async () => {
    const response = await app.request("/v1/charts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        birth: BIRTH,
        evaluation: {
          date: "2026-12-25",
          time: "12:00:00",
          timezone: "Asia/Kolkata",
        },
      }),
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
