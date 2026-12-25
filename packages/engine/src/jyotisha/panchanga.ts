import {
  MOVABLE_KARANAS,
  NAKSHATRA_SPAN,
  NITYA_YOGAS,
  TITHI_NAMES,
  VARA_NAMES,
} from "../constants.ts";
import {
  calculateBody,
  julianDayFromUtc,
  sunriseJulianDay,
  sunsetJulianDay,
  utcIsoFromJulianDay,
} from "../astronomy/ephemeris.ts";
import { EngineError } from "../errors.ts";
import { normalizeLongitude } from "../math/angles.ts";
import type { CalculationConfig, DailyPanchangaResult, GrahaPosition, PanchangaResult } from "@vedic-astro/shared";
import { nakshatraPada } from "./nakshatra.ts";

function tithiName(number: number): { name: string; paksha: "shukla" | "krishna" } {
  if (number === 15) {
    return { name: "Purnima", paksha: "shukla" };
  }
  if (number === 30) {
    return { name: "Amavasya", paksha: "krishna" };
  }
  if (number < 15) {
    const name = TITHI_NAMES[number - 1];
    if (!name) throw new Error(`Invalid tithi ${number}`);
    return { name, paksha: "shukla" };
  }
  const name = TITHI_NAMES[number - 16];
  if (!name) throw new Error(`Invalid tithi ${number}`);
  return { name, paksha: "krishna" };
}

export function karanaName(index: number): string {
  if (index === 0) return "Kimstughna";
  if (index >= 1 && index <= 56) {
    const name = MOVABLE_KARANAS[(index - 1) % 7];
    if (!name) throw new Error(`Invalid karana ${index}`);
    return name;
  }
  if (index === 57) return "Shakuni";
  if (index === 58) return "Chatushpada";
  if (index === 59) return "Naga";
  throw new Error(`Invalid karana index ${index}`);
}

function weekdayIndexSunday0(date: Temporal.PlainDate): number {
  return date.dayOfWeek % 7;
}

function localMidnightUtc(date: Temporal.PlainDate, timezone: string): string {
  return date
    .toZonedDateTime({
      timeZone: timezone,
      plainTime: Temporal.PlainTime.from("00:00:00"),
    })
    .toInstant()
    .toString();
}

function sunMoonAt(jdUt: number, config: CalculationConfig): { sun: number; moon: number } {
  return {
    sun: calculateBody(jdUt, "sun", config.node_mode, config.ayanamsa).longitude,
    moon: calculateBody(jdUt, "moon", config.node_mode, config.ayanamsa).longitude,
  };
}

function tithiNumberAt(jdUt: number, config: CalculationConfig): number {
  const { sun, moon } = sunMoonAt(jdUt, config);
  return Math.floor(normalizeLongitude(moon - sun) / 12) + 1;
}

function karanaIndexAt(jdUt: number, config: CalculationConfig): number {
  const { sun, moon } = sunMoonAt(jdUt, config);
  return Math.floor(normalizeLongitude(moon - sun) / 6);
}

function nakshatraIndexAt(jdUt: number, config: CalculationConfig): number {
  return nakshatraPada(calculateBody(jdUt, "moon", config.node_mode, config.ayanamsa).longitude).nakshatra_index;
}

function yogaNumberAt(jdUt: number, config: CalculationConfig): number {
  const { sun, moon } = sunMoonAt(jdUt, config);
  return Math.floor(normalizeLongitude(sun + moon) / NAKSHATRA_SPAN) + 1;
}

function findLimbEnd(
  startJd: number,
  current: number,
  indexAt: (jd: number) => number,
): number {
  let low = startJd;
  let high = startJd + 2 / 24;
  while (indexAt(high) === current && high - startJd < 3) {
    low = high;
    high += 2 / 24;
  }
  if (indexAt(high) === current) {
    throw new EngineError("PANCHANGA", "Failed to find Panchanga limb end time");
  }
  for (let i = 0; i < 40; i += 1) {
    const mid = (low + high) / 2;
    if (indexAt(mid) === current) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return high;
}

export function calculatePanchanga(args: {
  sun: GrahaPosition;
  moon: GrahaPosition;
  birthUtc: string;
  timezone: string;
  latitude: number;
  longitude: number;
}): PanchangaResult {
  const elongation = normalizeLongitude(args.moon.longitude - args.sun.longitude);
  const tithiNumber = Math.floor(elongation / 12) + 1;
  const tithi = tithiName(tithiNumber);

  const yogaLongitude = normalizeLongitude(args.sun.longitude + args.moon.longitude);
  const yogaNumber = Math.floor(yogaLongitude / NAKSHATRA_SPAN) + 1;
  const yogaName = NITYA_YOGAS[yogaNumber - 1];
  if (!yogaName) {
    throw new EngineError("PANCHANGA", `Invalid nitya yoga ${yogaNumber}`);
  }

  const karanaIndex = Math.floor(elongation / 6);

  const birthInstant = Temporal.Instant.from(args.birthUtc);
  const local = birthInstant.toZonedDateTimeISO(args.timezone);
  const localDate = local.toPlainDate();
  const midnightJd = julianDayFromUtc(localMidnightUtc(localDate, args.timezone)).jd_ut;
  let sunriseJd = sunriseJulianDay(midnightJd, args.latitude, args.longitude);
  let varaDate = localDate;

  if (julianDayFromUtc(args.birthUtc).jd_ut < sunriseJd) {
    varaDate = localDate.subtract({ days: 1 });
    sunriseJd = sunriseJulianDay(
      julianDayFromUtc(localMidnightUtc(varaDate, args.timezone)).jd_ut,
      args.latitude,
      args.longitude,
    );
  }

  const weekday_index = weekdayIndexSunday0(varaDate);
  const varaName = VARA_NAMES[weekday_index];
  if (!varaName) {
    throw new EngineError("PANCHANGA", "Invalid vara index");
  }

  return {
    kind: "birth_moment",
    tithi: {
      number: tithiNumber,
      name: tithi.name,
      paksha: tithi.paksha,
    },
    vara: {
      name: varaName,
      weekday_index,
      sunrise_utc: utcIsoFromJulianDay(sunriseJd),
      day_boundary: "local_sunrise",
    },
    nakshatra: nakshatraPada(args.moon.longitude),
    yoga: {
      number: yogaNumber,
      name: yogaName,
    },
    karana: {
      number: karanaIndex + 1,
      name: karanaName(karanaIndex),
    },
  };
}

export function calculateDailyPanchanga(args: {
  civilDate: string;
  timezone: string;
  latitude: number;
  longitude: number;
  config: CalculationConfig;
}): DailyPanchangaResult {
  const date = Temporal.PlainDate.from(args.civilDate);
  const midnightJd = julianDayFromUtc(localMidnightUtc(date, args.timezone)).jd_ut;
  const sunriseJd = sunriseJulianDay(midnightJd, args.latitude, args.longitude);
  const sunsetJd = sunsetJulianDay(sunriseJd, args.latitude, args.longitude);
  const { sun, moon } = sunMoonAt(sunriseJd, args.config);
  const elongation = normalizeLongitude(moon - sun);
  const tithiNumber = Math.floor(elongation / 12) + 1;
  const tithi = tithiName(tithiNumber);
  const yogaNumber = Math.floor(normalizeLongitude(sun + moon) / NAKSHATRA_SPAN) + 1;
  const yogaName = NITYA_YOGAS[yogaNumber - 1];
  if (!yogaName) {
    throw new EngineError("PANCHANGA", `Invalid nitya yoga ${yogaNumber}`);
  }
  const karanaIndex = Math.floor(elongation / 6);
  const nakshatra = nakshatraPada(moon);

  return {
    kind: "daily_local",
    civil_date: args.civilDate,
    sunrise_utc: utcIsoFromJulianDay(sunriseJd),
    sunset_utc: utcIsoFromJulianDay(sunsetJd),
    tithi: {
      number: tithiNumber,
      name: tithi.name,
      paksha: tithi.paksha,
      ends_at_utc: utcIsoFromJulianDay(
        findLimbEnd(sunriseJd, tithiNumber, (jd) => tithiNumberAt(jd, args.config)),
      ),
    },
    nakshatra: {
      ...nakshatra,
      ends_at_utc: utcIsoFromJulianDay(
        findLimbEnd(sunriseJd, nakshatra.nakshatra_index, (jd) => nakshatraIndexAt(jd, args.config)),
      ),
    },
    yoga: {
      number: yogaNumber,
      name: yogaName,
      ends_at_utc: utcIsoFromJulianDay(
        findLimbEnd(sunriseJd, yogaNumber, (jd) => yogaNumberAt(jd, args.config)),
      ),
    },
    karana: {
      number: karanaIndex + 1,
      name: karanaName(karanaIndex),
      ends_at_utc: utcIsoFromJulianDay(
        findLimbEnd(sunriseJd, karanaIndex, (jd) => karanaIndexAt(jd, args.config)),
      ),
    },
  };
}

export function vedicSunriseJulianDay(args: {
  birthUtc: string;
  timezone: string;
  latitude: number;
  longitude: number;
}): { sunriseJd: number; varaDate: Temporal.PlainDate; weekdayIndex: number } {
  const birthInstant = Temporal.Instant.from(args.birthUtc);
  const local = birthInstant.toZonedDateTimeISO(args.timezone);
  const localDate = local.toPlainDate();
  let sunriseJd = sunriseJulianDay(
    julianDayFromUtc(localMidnightUtc(localDate, args.timezone)).jd_ut,
    args.latitude,
    args.longitude,
  );
  let varaDate = localDate;
  if (julianDayFromUtc(args.birthUtc).jd_ut < sunriseJd) {
    varaDate = localDate.subtract({ days: 1 });
    sunriseJd = sunriseJulianDay(
      julianDayFromUtc(localMidnightUtc(varaDate, args.timezone)).jd_ut,
      args.latitude,
      args.longitude,
    );
  }
  return { sunriseJd, varaDate, weekdayIndex: weekdayIndexSunday0(varaDate) };
}
