import { Hono } from "hono";
import { cors } from "hono/cors";
import { calculateChart, EngineError, type CalculationRequest } from "@vedic-astro/engine/worker";

const EPHEMERIS_ERRORS = new Set([
  "EPHEMERIS_MISSING",
  "EPHEMERIS_CALC",
  "EPHEMERIS_FALLBACK",
  "EPHEMERIS_UNAVAILABLE",
  "JULIAN_DAY",
  "AYANAMSA",
  "LAGNA",
  "HOUSES",
  "SUNRISE",
  "SUNSET",
  "DECLINATION",
  "MEAN_LONGITUDE",
  "EQUATION_OF_TIME",
]);

function errorResponse(error: EngineError): { status: 400 | 500; body: { error: { code: string; message: string } } } {
  return {
    status: EPHEMERIS_ERRORS.has(error.code) ? 500 : 400,
    body: { error: { code: error.code, message: error.message } },
  };
}

function parseCalculationRequest(body: unknown): CalculationRequest {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new EngineError("INVALID_REQUEST", "Request body must be a JSON object");
  }

  const request = body as Record<string, unknown>;
  if (!request.birth || typeof request.birth !== "object" || Array.isArray(request.birth)) {
    throw new EngineError("INVALID_BIRTH", "birth is required");
  }

  return request as CalculationRequest;
}

export function createApi(initEngine: () => Promise<void>) {
  const app = new Hono();
  let ready: Promise<void> | undefined;

  const ensureEngine = () => {
    ready ??= initEngine();
    return ready;
  };

  app.use("*", cors());

  app.get("/health", (c) => c.json({ ok: true, service: "vedic-astro-api" }));

  app.post("/v1/charts", async (c) => {
    try {
      await ensureEngine();
      let body: unknown;
      try {
        body = await c.req.json();
      } catch {
        throw new EngineError("INVALID_JSON", "Request body must be valid JSON");
      }
      const result = calculateChart(parseCalculationRequest(body));
      return c.json(result);
    } catch (error) {
      if (error instanceof EngineError) {
        const mapped = errorResponse(error);
        return c.json(mapped.body, mapped.status);
      }
      return c.json({ error: { code: "INTERNAL", message: "Chart calculation failed" } }, 500);
    }
  });

  return app;
}
