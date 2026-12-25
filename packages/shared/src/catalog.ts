import type { ChartResult, DailyPanchangaResult, Nakshatra, Rashi, TransitGraha } from "./chart.ts";
import type { HOROSCOPE_PERIODS, MATCHING_GENDERS } from "./constants.ts";

export type DoshaStatus = "present" | "absent" | "cancelled" | "indeterminate";
export type MatchingGender = (typeof MATCHING_GENDERS)[number];
export type HoroscopePeriod = (typeof HOROSCOPE_PERIODS)[number];

export type MangalDoshaResult = {
  rule_id: "mangal_dosha";
  version: "1";
  status: DoshaStatus;
  houses_from_lagna: number;
  houses_from_moon: number;
  houses_from_venus: number;
  manglik_references: Array<"lagna" | "chandra" | "shukra">;
  cancellations: string[];
  evidence: Record<string, string | number | boolean | string[]>;
};

export type KaalSarpResult = {
  rule_id: "kaal_sarp";
  version: "1";
  status: DoshaStatus;
  type: string | null;
  rahu_house: number;
  direction: "rahu_to_ketu" | "ketu_to_rahu" | null;
  evidence: Record<string, string | number | boolean | string[]>;
};

export type SaturnPeriodKind = "sade_sati" | "small_panoti";
export type SadeSatiPhase = "rising" | "peak" | "setting" | "none";

export type SaturnPeriod = {
  kind: SaturnPeriodKind;
  phase: SadeSatiPhase | "fourth" | "eighth";
  saturn_rashi: Rashi;
  house_from_moon: number;
  start: string;
  end: string;
  current: boolean;
};

export type SadeSatiResult = {
  rule_id: "sade_sati";
  version: "1";
  moon_rashi: Rashi;
  evaluation_at: string;
  saturn_rashi: Rashi;
  house_from_moon: number;
  active: boolean;
  phase: SadeSatiPhase;
  small_panoti: boolean;
  periods: SaturnPeriod[];
};

export type KootaScore = {
  name: string;
  score: number;
  max: number;
  detail: string;
};

export type MatchingResult = {
  rule_id: "ashtakoot";
  version: "1";
  total: number;
  max: 36;
  band: "poor" | "average" | "good" | "excellent";
  kootas: KootaScore[];
  mangal: {
    native: DoshaStatus;
    partner: DoshaStatus;
    compatible: boolean;
  };
};

export type DayWindow = {
  name: "rahu_kaal" | "yamaganda" | "gulika";
  start_utc: string;
  end_utc: string;
  part: number;
};

export type DayWindowsResult = {
  civil_date: string;
  timezone: string;
  latitude: number;
  longitude: number;
  vara: string;
  weekday_index: number;
  sunrise_utc: string;
  sunset_utc: string;
  windows: DayWindow[];
  daily_panchanga: DailyPanchangaResult;
};

export type BabyNameSyllable = {
  nakshatra: Nakshatra;
  pada: number;
  syllable: string;
  all_pada_syllables: [string, string, string, string];
};

export type VarshphalResult = {
  year: number;
  solar_return_utc: string;
  muntha_rashi: Rashi;
  muntha_house: number;
  chart: ChartResult;
};

export type TransitSnapshot = {
  label: string;
  evaluation_utc: string;
  grahas: TransitGraha[];
};

export type PeriodTransitResult = {
  period: HoroscopePeriod;
  year?: number;
  snapshots: TransitSnapshot[];
};
