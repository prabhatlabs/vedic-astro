import { EngineError } from "@vedic-astro/engine/worker";
import { InterpretError } from "@vedic-astro/interpret";
import type { ApiErrorBody } from "@vedic-astro/shared";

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

const INTERPRET_STATUS: Record<string, 400 | 502 | 503> = {
  INVALID_INSIGHT: 400,
  MISSING_CHART: 400,
  MISSING_PARTNER: 400,
  MISSING_QUESTION: 400,
  MISSING_PLACE: 400,
  INVALID_CHART: 400,
  INVALID_REQUEST: 400,
  MISSING_API_KEY: 503,
  FREEAI_ERROR: 502,
  FREEAI_INVALID_JSON: 502,
  EMPTY_COMPLETION: 502,
  CHART_DUMP: 502,
  AI_FACT_DRIFT: 502,
  AI_QA_FAILED: 502,
};

export function mapApiError(
  error: unknown,
  fallback: string,
): { status: 400 | 500 | 502 | 503; body: ApiErrorBody } {
  if (error instanceof EngineError) {
    return {
      status: EPHEMERIS_ERRORS.has(error.code) ? 500 : 400,
      body: { error: { code: error.code, message: error.message } },
    };
  }

  if (error instanceof InterpretError) {
    return {
      status: INTERPRET_STATUS[error.code] ?? 500,
      body: { error: { code: error.code, message: error.message } },
    };
  }

  return {
    status: 500,
    body: { error: { code: "INTERNAL", message: fallback } },
  };
}
