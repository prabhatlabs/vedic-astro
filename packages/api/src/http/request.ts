import { EngineError } from "@vedic-astro/engine/worker";
import {
  HOROSCOPE_PERIODS,
  MATCHING_GENDERS,
  PRODUCTS,
  type CalculationRequest,
  type HoroscopePeriod,
  type InsightNative,
  type InsightRequest,
  type MatchingGender,
} from "@vedic-astro/shared";

const INSIGHT_PRODUCTS = ["kundli", "career", "love", "business", "dasha_phal", "horoscope"] as const;

function isInsightProduct(value: string): value is (typeof INSIGHT_PRODUCTS)[number] {
  return (INSIGHT_PRODUCTS as readonly string[]).includes(value);
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new EngineError("INVALID_JSON", "Request body must be valid JSON");
  }
}

export function parseCalculationRequest(body: unknown): CalculationRequest {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new EngineError("INVALID_REQUEST", "Request body must be a JSON object");
  }

  const request = body as Record<string, unknown>;
  if (!request.birth || typeof request.birth !== "object" || Array.isArray(request.birth)) {
    throw new EngineError("INVALID_BIRTH", "birth is required");
  }

  return request as CalculationRequest;
}

function parseNative(value: unknown): InsightNative | undefined {
  if (value === undefined) return undefined;
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new EngineError("INVALID_NATIVE", "native must be an object with optional name and gender");
  }

  const native = value as Record<string, unknown>;
  const parsed: InsightNative = {};

  if (native.name !== undefined) {
    if (typeof native.name !== "string") {
      throw new EngineError("INVALID_NAME", "native.name must be a string");
    }
    const name = native.name.trim();
    if (name) parsed.name = name;
  }

  if (native.gender !== undefined) {
    if (typeof native.gender !== "string" || !MATCHING_GENDERS.includes(native.gender as MatchingGender)) {
      throw new EngineError("INVALID_GENDER", "native.gender must be male or female");
    }
    parsed.gender = native.gender as MatchingGender;
  }

  return parsed;
}

export function parseInsightRequest(body: unknown): InsightRequest {
  const request = parseCalculationRequest(body) as InsightRequest;
  const raw = body as Record<string, unknown>;
  const native = parseNative(raw.native);
  if (native) request.native = native;

  if (raw.product !== undefined) {
    if (typeof raw.product !== "string" || !(PRODUCTS as readonly string[]).includes(raw.product) || !isInsightProduct(raw.product)) {
      throw new EngineError(
        "INVALID_PRODUCT",
        "product must be kundli, career, love, business, dasha_phal, or horoscope",
      );
    }
    request.product = raw.product;
  }

  if (raw.period !== undefined) {
    if (typeof raw.period !== "string" || !HOROSCOPE_PERIODS.includes(raw.period as HoroscopePeriod)) {
      throw new EngineError("INVALID_PERIOD", "period must be daily, weekly, monthly, or yearly");
    }
    request.period = raw.period as HoroscopePeriod;
  }

  if (raw.year !== undefined) {
    if (typeof raw.year !== "number" || !Number.isInteger(raw.year) || raw.year < 1) {
      throw new EngineError("INVALID_YEAR", "year must be a positive integer");
    }
    request.year = raw.year;
  }

  if (raw.bundle !== undefined) {
    if (typeof raw.bundle !== "boolean") {
      throw new EngineError("INVALID_BUNDLE", "bundle must be a boolean");
    }
    request.bundle = raw.bundle;
  }

  return request;
}
