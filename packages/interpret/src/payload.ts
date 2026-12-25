import type { ChartResult, DashaPeriod, VargaChart, VargaId } from "@vedic-astro/shared";
import { InterpretError } from "./errors.ts";
import { PAYLOAD_VERSION } from "./versions.ts";

export const INTERPRET_VARGAS = ["D1", "D9", "D10"] as const satisfies readonly VargaId[];

export type CompactPeriod = {
  id: string;
  lord: DashaPeriod["lord"];
  level: DashaPeriod["level"];
  start: string;
  end: string;
  current: boolean;
};

export type CompactDashaFocus = {
  mahadasha: CompactPeriod;
  antardasha: CompactPeriod | null;
  pratyantardasha: CompactPeriod | null;
  previous_antardasha: CompactPeriod | null;
  next_antardasha: CompactPeriod | null;
  current_antardasha_pratyantardashas: CompactPeriod[];
};

export type InterpretPayload = {
  payload_version: typeof PAYLOAD_VERSION;
  calculation_id: string;
  calculated_at: string;
  engine_version: string;
  configuration: ChartResult["configuration"];
  birth_input: ChartResult["birth_input"];
  grahas: Array<{
    graha: ChartResult["grahas"][number]["graha"];
    rashi: ChartResult["grahas"][number]["rashi"];
    degree_in_rashi: number;
    degree_split: ChartResult["grahas"][number]["degree_split"];
    nakshatra: ChartResult["grahas"][number]["nakshatra"];
    pada: number;
    nakshatra_lord: ChartResult["grahas"][number]["nakshatra_lord"];
    retrograde: boolean;
  }>;
  lagna: {
    rashi: ChartResult["lagna"]["rashi"];
    degree_in_rashi: number;
    degree_split: ChartResult["lagna"]["degree_split"];
    nakshatra: ChartResult["lagna"]["nakshatra"];
    pada: number;
    nakshatra_lord: ChartResult["lagna"]["nakshatra_lord"];
  };
  charts: Partial<Record<(typeof INTERPRET_VARGAS)[number], VargaChart>>;
  house_analysis: ChartResult["house_analysis"];
  bhava_chalit: ChartResult["bhava_chalit"];
  aspects: ChartResult["aspects"];
  planetary_conditions: ChartResult["planetary_conditions"];
  strengths: ChartResult["strengths"];
  yogas: ChartResult["yogas"];
  dashas: {
    system: ChartResult["dashas"]["system"];
    year_convention: ChartResult["dashas"]["year_convention"];
    moon_nakshatra: ChartResult["dashas"]["moon_nakshatra"];
    moon_nakshatra_lord: ChartResult["dashas"]["moon_nakshatra_lord"];
    balance_at_birth: ChartResult["dashas"]["balance_at_birth"];
    evaluation_at: string;
    mahadasha_timeline: CompactPeriod[];
    current_mahadasha_antardashas: CompactPeriod[];
    focus: CompactDashaFocus | null;
  };
  panchanga: ChartResult["panchanga"];
  daily_panchanga: ChartResult["daily_panchanga"];
  transits?: ChartResult["transits"];
  uncertainty?: ChartResult["uncertainty"];
  provenance: {
    modules: string[];
    library: ChartResult["provenance"]["library"];
    ephemeris: ChartResult["provenance"]["ephemeris"];
    warnings: string[];
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function assertChartResult(value: unknown): ChartResult {
  if (!isRecord(value)) {
    throw new InterpretError("INVALID_CHART", "Chart JSON must be an object");
  }

  const required = [
    "calculation_id",
    "calculated_at",
    "engine_version",
    "configuration",
    "birth_input",
    "grahas",
    "lagna",
    "charts",
    "house_analysis",
    "bhava_chalit",
    "aspects",
    "planetary_conditions",
    "strengths",
    "yogas",
    "dashas",
    "panchanga",
    "daily_panchanga",
    "provenance",
  ] as const;

  for (const key of required) {
    if (!(key in value)) {
      throw new InterpretError("INVALID_CHART", `Chart JSON is missing ${key}`);
    }
  }

  if (!Array.isArray(value.grahas) || !isRecord(value.charts) || !isRecord(value.dashas)) {
    throw new InterpretError("INVALID_CHART", "Chart JSON is missing required chart sections");
  }

  return value as ChartResult;
}

function roundNumber(value: number): number {
  return Math.round(value * 1e4) / 1e4;
}

function compactPeriod(period: DashaPeriod): CompactPeriod {
  return {
    id: period.id,
    lord: period.lord,
    level: period.level,
    start: period.start,
    end: period.end,
    current: period.current,
  };
}

function findCurrentIndex(periods: DashaPeriod[]): number {
  return periods.findIndex((period) => period.current);
}

function neighbor(periods: DashaPeriod[], index: number, offset: number): CompactPeriod | null {
  const period = periods[index + offset];
  return period ? compactPeriod(period) : null;
}

function compactDashas(dashas: ChartResult["dashas"]): InterpretPayload["dashas"] {
  const mahadashas = dashas.mahadashas;
  const currentMdIndex = findCurrentIndex(mahadashas);
  const currentMd = currentMdIndex >= 0 ? mahadashas[currentMdIndex] : undefined;
  const antardashas = currentMd?.antardashas ?? [];
  const currentAdIndex = findCurrentIndex(antardashas);
  const currentAd = currentAdIndex >= 0 ? antardashas[currentAdIndex] : undefined;
  const pratyantardashas = currentAd?.pratyantardashas ?? [];
  const currentPdIndex = findCurrentIndex(pratyantardashas);
  const currentPd = currentPdIndex >= 0 ? pratyantardashas[currentPdIndex] : undefined;

  return {
    system: dashas.system,
    year_convention: dashas.year_convention,
    moon_nakshatra: dashas.moon_nakshatra,
    moon_nakshatra_lord: dashas.moon_nakshatra_lord,
    balance_at_birth: {
      lord: dashas.balance_at_birth.lord,
      years: roundNumber(dashas.balance_at_birth.years),
      days: roundNumber(dashas.balance_at_birth.days),
    },
    evaluation_at: dashas.evaluation_at,
    mahadasha_timeline: mahadashas.map(compactPeriod),
    current_mahadasha_antardashas: antardashas.map(compactPeriod),
    focus:
      currentMd === undefined
        ? null
        : {
            mahadasha: compactPeriod(currentMd),
            antardasha: currentAd ? compactPeriod(currentAd) : null,
            pratyantardasha: currentPd ? compactPeriod(currentPd) : null,
            previous_antardasha: neighbor(antardashas, currentAdIndex, -1),
            next_antardasha: neighbor(antardashas, currentAdIndex, 1),
            current_antardasha_pratyantardashas: pratyantardashas.map(compactPeriod),
          },
  };
}

function compactCharts(charts: ChartResult["charts"]): InterpretPayload["charts"] {
  const selected: InterpretPayload["charts"] = {};
  for (const varga of INTERPRET_VARGAS) {
    const chart = charts[varga];
    if (chart) selected[varga] = chart;
  }
  return selected;
}

export function buildInterpretPayload(chart: ChartResult): InterpretPayload {
  const payload: InterpretPayload = {
    payload_version: PAYLOAD_VERSION,
    calculation_id: chart.calculation_id,
    calculated_at: chart.calculated_at,
    engine_version: chart.engine_version,
    configuration: chart.configuration,
    birth_input: chart.birth_input,
    grahas: chart.grahas.map((graha) => ({
      graha: graha.graha,
      rashi: graha.rashi,
      degree_in_rashi: roundNumber(graha.degree_in_rashi),
      degree_split: {
        degree: graha.degree_split.degree,
        minute: graha.degree_split.minute,
        second: roundNumber(graha.degree_split.second),
      },
      nakshatra: graha.nakshatra,
      pada: graha.pada,
      nakshatra_lord: graha.nakshatra_lord,
      retrograde: graha.retrograde,
    })),
    lagna: {
      rashi: chart.lagna.rashi,
      degree_in_rashi: roundNumber(chart.lagna.degree_in_rashi),
      degree_split: {
        degree: chart.lagna.degree_split.degree,
        minute: chart.lagna.degree_split.minute,
        second: roundNumber(chart.lagna.degree_split.second),
      },
      nakshatra: chart.lagna.nakshatra,
      pada: chart.lagna.pada,
      nakshatra_lord: chart.lagna.nakshatra_lord,
    },
    charts: compactCharts(chart.charts),
    house_analysis: chart.house_analysis,
    bhava_chalit: chart.bhava_chalit,
    aspects: chart.aspects,
    planetary_conditions: chart.planetary_conditions.map((condition) => ({
      ...condition,
      combustion_distance:
        condition.combustion_distance === null ? null : roundNumber(condition.combustion_distance),
      combustion_orb: condition.combustion_orb === null ? null : roundNumber(condition.combustion_orb),
      deep_exaltation_longitude:
        condition.deep_exaltation_longitude === null
          ? null
          : roundNumber(condition.deep_exaltation_longitude),
    })),
    strengths: chart.strengths,
    yogas: chart.yogas,
    dashas: compactDashas(chart.dashas),
    panchanga: chart.panchanga,
    daily_panchanga: chart.daily_panchanga,
    provenance: {
      modules: chart.provenance.modules,
      library: chart.provenance.library,
      ephemeris: chart.provenance.ephemeris,
      warnings: chart.provenance.warnings,
    },
  };

  if (chart.transits) payload.transits = chart.transits;
  if (chart.uncertainty) payload.uncertainty = chart.uncertainty;
  return payload;
}

export function serializeInterpretPayload(payload: InterpretPayload): string {
  return JSON.stringify(payload);
}
