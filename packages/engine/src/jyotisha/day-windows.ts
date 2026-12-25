import { julianDayFromUtc, sunriseJulianDay, sunsetJulianDay, utcIsoFromJulianDay } from "../astronomy/ephemeris.ts";
import { VARA_NAMES } from "../constants.ts";
import { resolveLocalDateTime } from "../birth/timezone.ts";
import type { Ayanamsa } from "../types.ts";
import { calculateDailyPanchanga } from "./panchanga.ts";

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
  daily_panchanga: ReturnType<typeof calculateDailyPanchanga>;
};

const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
const YAMA_PART = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_PART = [7, 6, 5, 4, 3, 2, 1];

function windowFor(
  name: DayWindow["name"],
  part: number,
  sunriseJd: number,
  sunsetJd: number,
): DayWindow {
  const span = (sunsetJd - sunriseJd) / 8;
  const start = sunriseJd + (part - 1) * span;
  const end = start + span;
  return {
    name,
    part,
    start_utc: utcIsoFromJulianDay(start),
    end_utc: utcIsoFromJulianDay(end),
  };
}

export function calculateDayWindows(input: {
  date: string;
  timezone: string;
  latitude: number;
  longitude: number;
  ayanamsa?: Ayanamsa;
}): DayWindowsResult {
  const localNoon = resolveLocalDateTime(input.date, "12:00:00", input.timezone);
  const jd = julianDayFromUtc(localNoon.utc_datetime).jd_ut;
  const sunriseJd = sunriseJulianDay(jd, input.latitude, input.longitude);
  let sunsetJd = sunsetJulianDay(jd, input.latitude, input.longitude);
  if (sunsetJd <= sunriseJd) {
    sunsetJd = sunsetJulianDay(sunriseJd + 0.01, input.latitude, input.longitude);
  }

  const weekday = Temporal.PlainDate.from(input.date).dayOfWeek % 7;
  const vara = VARA_NAMES[weekday];
  if (!vara) throw new Error(`Invalid weekday ${weekday}`);

  const daily = calculateDailyPanchanga({
    civilDate: input.date,
    timezone: input.timezone,
    latitude: input.latitude,
    longitude: input.longitude,
    config: {
      ayanamsa: input.ayanamsa ?? "lahiri",
      node_mode: "mean",
      house_method: "whole_sign",
      varga_method: "parashari",
      dasha_system: "vimshottari",
      dasha_year_convention: "savana_360",
    },
  });

  return {
    civil_date: input.date,
    timezone: input.timezone,
    latitude: input.latitude,
    longitude: input.longitude,
    vara: daily.kind === "daily_local" ? vara : vara,
    weekday_index: weekday,
    sunrise_utc: utcIsoFromJulianDay(sunriseJd),
    sunset_utc: utcIsoFromJulianDay(sunsetJd),
    windows: [
      windowFor("rahu_kaal", RAHU_PART[weekday]!, sunriseJd, sunsetJd),
      windowFor("yamaganda", YAMA_PART[weekday]!, sunriseJd, sunsetJd),
      windowFor("gulika", GULIKA_PART[weekday]!, sunriseJd, sunsetJd),
    ],
    daily_panchanga: daily,
  };
}
