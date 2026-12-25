import { calculateBody, julianDayFromUtc, utcIsoFromJulianDay } from "../astronomy/ephemeris.ts";
import { calculateChart } from "../calculation/orchestrator.ts";
import { angularDistance, normalizeLongitude } from "../math/angles.ts";
import type { ChartResult } from "../types.ts";
import { rashiFromIndex } from "./rashi.ts";
import { wholeSignHouse } from "./bhava.ts";

export type VarshphalResult = {
  year: number;
  solar_return_utc: string;
  muntha_rashi: ChartResult["lagna"]["rashi"];
  muntha_house: number;
  chart: ChartResult;
};

function sunLongitude(jdUt: number, chart: ChartResult): number {
  return calculateBody(jdUt, "sun", chart.configuration.node_mode, chart.configuration.ayanamsa).longitude;
}

function signedDelta(current: number, target: number): number {
  const delta = normalizeLongitude(current - target);
  return delta > 180 ? delta - 360 : delta;
}

export function calculateVarshphal(chart: ChartResult, year: number): VarshphalResult {
  const natalSun = chart.grahas.find((graha) => graha.graha === "Surya");
  if (!natalSun) throw new Error("Missing Surya");
  const birthMonthDay = chart.birth_input.local_datetime.slice(5, 10);
  const guessUtc = `${year}-${birthMonthDay}T${chart.birth_input.local_datetime.slice(11)}`;
  let jd = julianDayFromUtc(`${guessUtc}Z`.replace("ZZ", "Z")).jd_ut;
  try {
    jd = julianDayFromUtc(
      Temporal.ZonedDateTime.from({
        timeZone: chart.birth_input.timezone,
        year,
        month: Number(birthMonthDay.slice(0, 2)),
        day: Number(birthMonthDay.slice(3, 5)),
        hour: Number(chart.birth_input.local_datetime.slice(11, 13)),
        minute: Number(chart.birth_input.local_datetime.slice(14, 16)),
        second: Number(chart.birth_input.local_datetime.slice(17, 19)),
      })
        .toInstant()
        .toString(),
    ).jd_ut;
  } catch {
    jd = julianDayFromUtc(`${year}-01-01T00:00:00Z`).jd_ut;
  }

  for (let i = 0; i < 12; i += 1) {
    const current = sunLongitude(jd, chart);
    const delta = signedDelta(current, natalSun.longitude);
    if (Math.abs(delta) < 1e-5) break;
    jd -= delta / 0.9856;
  }

  const solarReturnUtc = utcIsoFromJulianDay(jd);
  const instant = Temporal.Instant.from(solarReturnUtc);
  const local = instant.toZonedDateTimeISO(chart.birth_input.timezone);
  const annual = calculateChart({
    birth: {
      date_of_birth: local.toPlainDate().toString(),
      time_of_birth: local.toPlainTime().toString({ smallestUnit: "second" }),
      timezone: chart.birth_input.timezone,
      latitude: chart.birth_input.latitude,
      longitude: chart.birth_input.longitude,
      time_quality: "exact",
    },
    configuration: {
      ayanamsa: chart.configuration.ayanamsa,
      node_mode: chart.configuration.node_mode,
      house_method: chart.configuration.house_method,
    },
  });

  const birthYear = Number(chart.birth_input.local_datetime.slice(0, 4));
  const age = Math.max(0, year - birthYear);
  const munthaIndex = (chart.lagna.rashi_index + age) % 12;
  const munthaRashi = rashiFromIndex(munthaIndex);

  return {
    year,
    solar_return_utc: solarReturnUtc,
    muntha_rashi: munthaRashi,
    muntha_house: wholeSignHouse(munthaIndex, annual.lagna.rashi_index),
    chart: annual,
  };
}

export function solarReturnErrorArc(chart: ChartResult, year: number): number {
  const result = calculateVarshphal(chart, year);
  const natalSun = chart.grahas.find((graha) => graha.graha === "Surya")!;
  const annualSun = result.chart.grahas.find((graha) => graha.graha === "Surya")!;
  return angularDistance(natalSun.longitude, annualSun.longitude);
}
