import { calculateBody, julianDayFromUtc, utcIsoFromJulianDay } from "../astronomy/ephemeris.ts";
import { RASHIS } from "../constants.ts";
import type { CalculationConfig, ChartResult, Rashi } from "../types.ts";
import { wholeSignHouse } from "./bhava.ts";
import { rashiFromLongitude } from "./rashi.ts";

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

function saturnLongitude(jdUt: number, config: CalculationConfig): number {
  return calculateBody(jdUt, "saturn", config.node_mode, config.ayanamsa).longitude;
}

function findIngress(startJd: number, endJd: number, targetRashiIndex: number, config: CalculationConfig): number {
  let low = startJd;
  let high = endJd;
  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    const index = rashiFromLongitude(saturnLongitude(mid, config)).rashi_index;
    if (index === targetRashiIndex) high = mid;
    else low = mid;
  }
  return high;
}

function phaseForHouse(house: number): SadeSatiPhase | "fourth" | "eighth" | null {
  if (house === 12) return "rising";
  if (house === 1) return "peak";
  if (house === 2) return "setting";
  if (house === 4) return "fourth";
  if (house === 8) return "eighth";
  return null;
}

export function calculateSadeSati(
  chart: ChartResult,
  evaluationUtc = chart.dashas.evaluation_at,
): SadeSatiResult {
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

  const evalJd = julianDayFromUtc(evaluationUtc).jd_ut;
  const saturnNow = rashiFromLongitude(saturnLongitude(evalJd, config));
  const houseNow = wholeSignHouse(saturnNow.rashi_index, moon.rashi_index);
  const phaseNow = phaseForHouse(houseNow);
  const active = phaseNow === "rising" || phaseNow === "peak" || phaseNow === "setting";

  const windowStart = evalJd - 12 * 365.25;
  const windowEnd = evalJd + 12 * 365.25;
  const periods: SaturnPeriod[] = [];
  let cursor = windowStart;
  let previousIndex = rashiFromLongitude(saturnLongitude(cursor, config)).rashi_index;

  while (cursor < windowEnd) {
    const next = Math.min(cursor + 20, windowEnd);
    const nextIndex = rashiFromLongitude(saturnLongitude(next, config)).rashi_index;
    if (nextIndex !== previousIndex) {
      const ingress = findIngress(cursor, next, nextIndex, config);
      const house = wholeSignHouse(nextIndex, moon.rashi_index);
      const phase = phaseForHouse(house);
      if (phase) {
        const start = utcIsoFromJulianDay(ingress);
        let exitJd = ingress + 1;
        while (exitJd < windowEnd) {
          const probe = Math.min(exitJd + 20, windowEnd);
          const probeIndex = rashiFromLongitude(saturnLongitude(probe, config)).rashi_index;
          if (probeIndex !== nextIndex) {
            exitJd = findIngress(exitJd, probe, probeIndex, config);
            break;
          }
          exitJd = probe;
        }
        const end = utcIsoFromJulianDay(exitJd);
        const kind: SaturnPeriodKind = house === 4 || house === 8 ? "small_panoti" : "sade_sati";
        periods.push({
          kind,
          phase,
          saturn_rashi: RASHIS[nextIndex]!,
          house_from_moon: house,
          start,
          end,
          current: evaluationUtc >= start && evaluationUtc < end,
        });
      }
      previousIndex = nextIndex;
      cursor = ingress + 0.2;
      continue;
    }
    previousIndex = nextIndex;
    cursor = next;
  }

  return {
    rule_id: "sade_sati",
    version: "1",
    moon_rashi: moon.rashi,
    evaluation_at: evaluationUtc,
    saturn_rashi: saturnNow.rashi,
    house_from_moon: houseNow,
    active,
    phase: active ? (phaseNow as SadeSatiPhase) : "none",
    small_panoti: houseNow === 4 || houseNow === 8,
    periods,
  };
}
