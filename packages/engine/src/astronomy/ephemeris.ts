import { EngineError } from "../errors.ts";
import { normalizeLongitude } from "../math/angles.ts";
import type { Ayanamsa, NodeMode } from "@vedic-astro/shared";
import { getEphemerisAdapter } from "./adapter.ts";
import {
  SE_BIT_DISC_CENTER,
  SE_CALC_RISE,
  SE_CALC_SET,
  SE_EARTH,
  SE_ERR,
  SE_JUPITER,
  SE_MARS,
  SE_MEAN_NODE,
  SE_MERCURY,
  SE_MOON,
  SE_OK,
  SE_SATURN,
  SE_SUN,
  SE_TRUE_NODE,
  SE_VENUS,
  SEFLG_EQUATORIAL,
  SEFLG_SIDEREAL,
  SEFLG_SPEED,
  SEFLG_SWIEPH,
} from "./swe-ids.ts";

const BODY_IDS = {
  sun: SE_SUN,
  moon: SE_MOON,
  mars: SE_MARS,
  mercury: SE_MERCURY,
  jupiter: SE_JUPITER,
  venus: SE_VENUS,
  saturn: SE_SATURN,
} as const;

export type EphemerisBody = keyof typeof BODY_IDS | "rahu";

export type BodyCoordinates = {
  longitude: number;
  latitude: number;
  distance_au: number;
  speed_longitude: number;
  flags: number;
};

export function ephemerisDirectory(): string {
  return getEphemerisAdapter().directory();
}

export function ensureEphemeris(): void {
  getEphemerisAdapter().ensureReady();
}

export function setAyanamsa(ayanamsa: Ayanamsa): void {
  getEphemerisAdapter().setSidMode(ayanamsa);
}

export function setLahiri(): void {
  setAyanamsa("lahiri");
}

export function libraryVersion(): string {
  return getEphemerisAdapter().version();
}

export function ephemerisProvenance() {
  return getEphemerisAdapter().provenance();
}

export function houseSystemName(code: string): string {
  return getEphemerisAdapter().houseName(code);
}

export function julianDayUt(
  year: number,
  month: number,
  day: number,
  hourDecimal: number,
): number {
  return getEphemerisAdapter().julday(year, month, day, hourDecimal);
}

export function julianDayFromUtc(utcIso: string): { jd_ut: number; jd_tt: number } {
  const instant = Temporal.Instant.from(utcIso);
  const utc = instant.toZonedDateTimeISO("UTC");
  const seconds = utc.second + utc.millisecond / 1000 + utc.microsecond / 1_000_000;
  return getEphemerisAdapter().utcToJd(utc.year, utc.month, utc.day, utc.hour, utc.minute, seconds);
}

export function utcIsoFromJulianDay(jdUt: number): string {
  const date = getEphemerisAdapter().revjul(jdUt);
  const hour = Math.floor(date.hour);
  const minuteFloat = (date.hour - hour) * 60;
  const minute = Math.floor(minuteFloat);
  const secondFloat = (minuteFloat - minute) * 60;
  const second = Math.floor(secondFloat);
  const millisecond = Math.round((secondFloat - second) * 1000);
  const plain = Temporal.PlainDateTime.from({
    year: date.year,
    month: date.month,
    day: date.day,
    hour,
    minute,
    second,
    millisecond: millisecond === 1000 ? 999 : millisecond,
  });
  return `${plain.toString({ smallestUnit: "millisecond" })}Z`;
}

export function ayanamsaValue(jdUt: number, ayanamsa: Ayanamsa = "lahiri"): number {
  ensureEphemeris();
  setAyanamsa(ayanamsa);
  const result = getEphemerisAdapter().ayanamsaExUt(jdUt);
  if (result.flag === SE_ERR) {
    throw new EngineError("AYANAMSA", result.error || "Failed to compute ayanamsa");
  }
  return result.data;
}

function siderealFlags(): number {
  return SEFLG_SWIEPH | SEFLG_SPEED | SEFLG_SIDEREAL;
}

function readCalc(jdUt: number, bodyId: number): BodyCoordinates {
  const flags = siderealFlags();
  const result = getEphemerisAdapter().calcUt(jdUt, bodyId, flags);
  if (result.flag === SE_ERR) {
    throw new EngineError("EPHEMERIS_CALC", result.error || "Ephemeris calculation failed");
  }
  if ((result.flag & SEFLG_SWIEPH) === 0) {
    throw new EngineError(
      "EPHEMERIS_FALLBACK",
      result.error || "Swiss Ephemeris files were not used for this calculation",
    );
  }
  return {
    longitude: normalizeLongitude(result.data[0] ?? 0),
    latitude: result.data[1] ?? 0,
    distance_au: result.data[2] ?? 0,
    speed_longitude: result.data[3] ?? 0,
    flags: result.flag,
  };
}

export function calculateBody(
  jdUt: number,
  body: EphemerisBody,
  nodeMode: NodeMode = "mean",
  ayanamsa: Ayanamsa = "lahiri",
): BodyCoordinates {
  ensureEphemeris();
  setAyanamsa(ayanamsa);

  if (body === "rahu") {
    const nodeId = nodeMode === "true" ? SE_TRUE_NODE : SE_MEAN_NODE;
    return readCalc(jdUt, nodeId);
  }

  return readCalc(jdUt, BODY_IDS[body]);
}

export function calculateAscendant(
  jdUt: number,
  latitude: number,
  longitude: number,
  ayanamsa: Ayanamsa = "lahiri",
): number {
  ensureEphemeris();
  setAyanamsa(ayanamsa);
  const result = getEphemerisAdapter().housesEx(jdUt, latitude, longitude, "W");
  if (result.flag !== SE_OK) {
    throw new EngineError("LAGNA", "Failed to compute sidereal ascendant");
  }
  return normalizeLongitude(result.ascendant);
}

export function calculateSripatiCusps(
  jdUt: number,
  latitude: number,
  longitude: number,
  ayanamsa: Ayanamsa,
): number[] {
  ensureEphemeris();
  setAyanamsa(ayanamsa);
  if (houseSystemName("S") !== "Sripati") {
    throw new EngineError("HOUSES", "Swiss Ephemeris house code S is not Sripati");
  }
  const result = getEphemerisAdapter().housesEx(jdUt, latitude, longitude, "S");
  if (result.flag !== SE_OK) {
    throw new EngineError("HOUSES", "Failed to compute Sripati cusps");
  }
  return result.cusps.map((cusp) => normalizeLongitude(cusp));
}

function riseOrSet(
  jdUt: number,
  latitude: number,
  longitude: number,
  kind: "rise" | "set",
): number {
  ensureEphemeris();
  const result = getEphemerisAdapter().riseTrans(
    jdUt,
    latitude,
    longitude,
    (kind === "rise" ? SE_CALC_RISE : SE_CALC_SET) | SE_BIT_DISC_CENTER,
  );
  if (result.flag !== SE_OK) {
    throw new EngineError(
      kind === "rise" ? "SUNRISE" : "SUNSET",
      result.error || `Failed to compute local ${kind === "rise" ? "sunrise" : "sunset"}`,
    );
  }
  return result.data;
}

export function sunriseJulianDay(jdUt: number, latitude: number, longitude: number): number {
  return riseOrSet(jdUt, latitude, longitude, "rise");
}

export function sunsetJulianDay(jdUt: number, latitude: number, longitude: number): number {
  return riseOrSet(jdUt, latitude, longitude, "set");
}

export function tropicalDeclination(jdUt: number, body: Exclude<EphemerisBody, "rahu">): number {
  ensureEphemeris();
  const result = getEphemerisAdapter().calcUt(
    jdUt,
    BODY_IDS[body],
    SEFLG_SWIEPH | SEFLG_EQUATORIAL,
  );
  if (result.flag === SE_ERR) {
    throw new EngineError("DECLINATION", result.error || "Failed to compute declination");
  }
  return result.data[1] ?? 0;
}

export function meanLongitudeTropical(jdTt: number, body: Exclude<EphemerisBody, "rahu">): number {
  ensureEphemeris();
  const adapter = getEphemerisAdapter();
  if (body === "sun") {
    return normalizeLongitude(adapter.orbitalMeanLongitude(jdTt, SE_EARTH) + 180);
  }
  return normalizeLongitude(adapter.orbitalMeanLongitude(jdTt, BODY_IDS[body]));
}

export function equationOfTimeDays(jdUt: number): number {
  ensureEphemeris();
  const result = getEphemerisAdapter().timeEqu(jdUt);
  if (result.flag !== SE_OK) {
    throw new EngineError("EQUATION_OF_TIME", result.error || "Failed to compute equation of time");
  }
  return result.data;
}
