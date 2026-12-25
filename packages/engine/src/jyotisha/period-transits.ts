import { julianDayFromUtc } from "../astronomy/ephemeris.ts";
import type { CalculationConfig, ChartResult, TransitGraha } from "../types.ts";
import { calculateTransits } from "./transits.ts";

export type HoroscopePeriod = "daily" | "weekly" | "monthly" | "yearly";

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

function addDays(utcIso: string, days: number): string {
  return Temporal.Instant.from(utcIso).add({ hours: Math.round(days * 24) }).toString();
}

export function calculatePeriodTransits(
  chart: ChartResult,
  period: HoroscopePeriod,
  evaluationUtc: string,
  year?: number,
): PeriodTransitResult {
  const moon = chart.grahas.find((graha) => graha.graha === "Chandra");
  if (!moon) throw new Error("Missing Chandra");
  const config: CalculationConfig = {
    ayanamsa: chart.configuration.ayanamsa,
    node_mode: chart.configuration.node_mode,
    house_method: chart.configuration.house_method,
    varga_method: "parashari",
    dasha_system: "vimshottari",
    dasha_year_convention: "savana_360",
  };

  const points: Array<{ label: string; utc: string }> = [{ label: "start", utc: evaluationUtc }];
  if (period === "weekly") {
    points.push({ label: "end", utc: addDays(evaluationUtc, 7) });
  } else if (period === "monthly") {
    points.push({ label: "middle", utc: addDays(evaluationUtc, 15) });
    points.push({ label: "end", utc: addDays(evaluationUtc, 30) });
  } else if (period === "yearly") {
    const start = year ? `${year}-01-01T00:00:00Z` : evaluationUtc;
    points[0] = { label: "start", utc: start };
    points.push({ label: "middle", utc: addDays(start, 182) });
    points.push({ label: "end", utc: addDays(start, 365) });
  }

  return {
    period,
    ...(year !== undefined ? { year } : {}),
    snapshots: points.map((point) => {
      const jd = julianDayFromUtc(point.utc).jd_ut;
      return {
        label: point.label,
        evaluation_utc: point.utc,
        grahas: calculateTransits(jd, config, chart.lagna, moon).grahas,
      };
    }),
  };
}
