import "./astronomy/use-native.ts";

export { calculateChart } from "./calculation/orchestrator.ts";
export { resolveLocalDateTime } from "./birth/timezone.ts";
export { EngineError } from "./errors.ts";
export { calculateKaalSarp, calculateMangalDosha } from "./jyotisha/dosha.ts";
export { calculateSadeSati } from "./jyotisha/sade-sati.ts";
export { calculateMatching } from "./jyotisha/matching.ts";
export { calculateDayWindows } from "./jyotisha/day-windows.ts";
export { babyNameSyllable, matchNamaAkshara } from "./jyotisha/names.ts";
export { calculateVarshphal } from "./jyotisha/varshphal.ts";
export { calculatePeriodTransits } from "./jyotisha/period-transits.ts";
export type {
  BirthInput,
  CalculationConfig,
  CalculationRequest,
  ChartResult,
  DashaPeriod,
  VargaChart,
  VargaId,
} from "@vedic-astro/shared";
export type { MangalDoshaResult, KaalSarpResult } from "@vedic-astro/shared";
export type { SadeSatiResult } from "@vedic-astro/shared";
export type { MatchingGender, MatchingResult } from "@vedic-astro/shared";
export type { DayWindowsResult } from "@vedic-astro/shared";
export type { BabyNameSyllable } from "@vedic-astro/shared";
export type { VarshphalResult } from "@vedic-astro/shared";
export type { HoroscopePeriod, PeriodTransitResult } from "@vedic-astro/shared";
