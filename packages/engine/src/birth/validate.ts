import { AYANAMSAS, HOUSE_METHODS } from "../constants.ts";
import { EngineError } from "../errors.ts";
import type { BirthInput, CalculationConfig, EvaluationInput, TimeQuality } from "@vedic-astro/shared";
import { resolveLocalDateTime, type ResolvedBirthTime } from "./timezone.ts";

const TIME_QUALITIES: TimeQuality[] = ["exact", "rounded", "estimated", "unknown", "user_provided"];

export const DEFAULT_CONFIG: CalculationConfig = {
  ayanamsa: "lahiri",
  node_mode: "mean",
  house_method: "whole_sign",
  varga_method: "parashari",
  dasha_system: "vimshottari",
  dasha_year_convention: "savana_360",
};

export function resolveConfig(partial?: Partial<CalculationConfig>): CalculationConfig {
  const config: CalculationConfig = { ...DEFAULT_CONFIG, ...partial };
  if (!AYANAMSAS.includes(config.ayanamsa)) {
    throw new EngineError(
      "UNSUPPORTED_CONFIG",
      "ayanamsa must be lahiri, raman, krishnamurti, yukteshwar, or true_citra",
    );
  }
  if (config.node_mode !== "mean" && config.node_mode !== "true") {
    throw new EngineError("UNSUPPORTED_CONFIG", "node_mode must be mean or true");
  }
  if (!HOUSE_METHODS.includes(config.house_method)) {
    throw new EngineError("UNSUPPORTED_CONFIG", "house_method must be whole_sign or sripati");
  }
  if (config.uncertainty_minutes !== undefined) {
    if (!Number.isFinite(config.uncertainty_minutes) || config.uncertainty_minutes < 0) {
      throw new EngineError("UNSUPPORTED_CONFIG", "uncertainty_minutes must be a non-negative number");
    }
  }
  if (config.varga_method !== "parashari") {
    throw new EngineError("UNSUPPORTED_CONFIG", "Only varga_method=parashari is implemented");
  }
  if (config.dasha_system !== "vimshottari") {
    throw new EngineError("UNSUPPORTED_CONFIG", "Only dasha_system=vimshottari is implemented");
  }
  if (config.dasha_year_convention !== "savana_360") {
    throw new EngineError("UNSUPPORTED_CONFIG", "Only dasha_year_convention=savana_360 is implemented");
  }
  return config;
}

export function validateBirthInput(input: BirthInput): {
  birth: BirthInput;
  resolved: ResolvedBirthTime;
  time_quality: TimeQuality;
} {
  if (typeof input.latitude !== "number" || input.latitude < -90 || input.latitude > 90) {
    throw new EngineError("INVALID_LATITUDE", "latitude must be between -90 and 90");
  }
  if (typeof input.longitude !== "number" || input.longitude < -180 || input.longitude > 180) {
    throw new EngineError("INVALID_LONGITUDE", "longitude must be between -180 and 180");
  }

  const time_quality = input.time_quality ?? "user_provided";
  if (!TIME_QUALITIES.includes(time_quality)) {
    throw new EngineError("INVALID_TIME_QUALITY", "Unsupported birth-time quality");
  }

  if (input.disambiguation && input.disambiguation !== "earlier" && input.disambiguation !== "later") {
    throw new EngineError("INVALID_DISAMBIGUATION", "disambiguation must be earlier or later");
  }

  const resolved = resolveLocalDateTime(
    input.date_of_birth,
    input.time_of_birth,
    input.timezone,
    input.disambiguation,
  );

  return { birth: input, resolved, time_quality };
}

export function validateEvaluation(input: EvaluationInput): ResolvedBirthTime {
  return resolveLocalDateTime(input.date, input.time, input.timezone, input.disambiguation);
}

export function assertSupportedUtc(utcIso: string): void {
  const instant = Temporal.Instant.from(utcIso);
  const start = Temporal.Instant.from("1800-01-01T00:00:00Z");
  const end = Temporal.Instant.from("2400-01-01T00:00:00Z");
  if (Temporal.Instant.compare(instant, start) < 0 || Temporal.Instant.compare(instant, end) >= 0) {
    throw new EngineError(
      "DATE_OUT_OF_RANGE",
      "This engine currently supports UTC dates from 1800-01-01 through 2399-12-31",
    );
  }
}
