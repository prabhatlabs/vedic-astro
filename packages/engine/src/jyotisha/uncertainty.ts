import { IMPLEMENTED_VARGAS } from "../constants.ts";
import { julianDayFromUtc } from "../astronomy/ephemeris.ts";
import type { CalculationConfig, GrahaPosition, LagnaPosition, UncertaintyResult } from "@vedic-astro/shared";
import { calculateGrahas, calculateLagna } from "./positions.ts";
import { vargaRashiIndex } from "./varga.ts";
import { rashiFromIndex } from "./rashi.ts";

function shiftUtc(utcIso: string, minutes: number): string {
  return Temporal.Instant.from(utcIso).add({ minutes }).toString();
}

export function calculateUncertainty(args: {
  minutes: number;
  birthUtc: string;
  latitude: number;
  longitude: number;
  config: CalculationConfig;
  lagna: LagnaPosition;
  grahas: GrahaPosition[];
}): UncertaintyResult {
  const earlyUtc = shiftUtc(args.birthUtc, -args.minutes);
  const lateUtc = shiftUtc(args.birthUtc, args.minutes);
  const unstable: string[] = [];

  for (const bound of [
    { label: "early", utc: earlyUtc },
    { label: "late", utc: lateUtc },
  ]) {
    const jd = julianDayFromUtc(bound.utc).jd_ut;
    const lagna = calculateLagna(jd, args.latitude, args.longitude, args.config);
    const grahas = calculateGrahas(jd, args.config);
    if (lagna.rashi !== args.lagna.rashi) {
      unstable.push(`${bound.label}: Lagna rashi ${args.lagna.rashi} -> ${lagna.rashi}`);
    }
    const moon = grahas.find((graha) => graha.graha === "Chandra");
    const natalMoon = args.grahas.find((graha) => graha.graha === "Chandra");
    if (moon && natalMoon) {
      if (moon.rashi !== natalMoon.rashi) {
        unstable.push(`${bound.label}: Chandra rashi ${natalMoon.rashi} -> ${moon.rashi}`);
      }
      if (moon.nakshatra !== natalMoon.nakshatra || moon.pada !== natalMoon.pada) {
        unstable.push(
          `${bound.label}: Chandra nakshatra/pada ${natalMoon.nakshatra} ${natalMoon.pada} -> ${moon.nakshatra} ${moon.pada}`,
        );
      }
    }
    for (const varga of IMPLEMENTED_VARGAS) {
      const natal = rashiFromIndex(vargaRashiIndex(args.lagna.longitude, varga));
      const shifted = rashiFromIndex(vargaRashiIndex(lagna.longitude, varga));
      if (natal !== shifted) {
        unstable.push(`${bound.label}: ${varga} Lagna ${natal} -> ${shifted}`);
      }
    }
  }

  return {
    minutes: args.minutes,
    early_utc: earlyUtc,
    late_utc: lateUtc,
    unstable,
  };
}
