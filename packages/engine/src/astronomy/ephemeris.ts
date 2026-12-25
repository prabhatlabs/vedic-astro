import { existsSync } from "node:fs";
import { join } from "node:path";
import sweph from "sweph";
import { EPHEMERIS_FILES } from "../constants.ts";
import { EngineError } from "../errors.ts";
import { normalizeLongitude } from "../math/angles.ts";
import type { Ayanamsa, NodeMode } from "../types.ts";

const EPHE_DIR = join(import.meta.dir, "..", "..", "ephe");

const BODY_IDS = {
  sun: sweph.constants.SE_SUN,
  moon: sweph.constants.SE_MOON,
  mars: sweph.constants.SE_MARS,
  mercury: sweph.constants.SE_MERCURY,
  jupiter: sweph.constants.SE_JUPITER,
  venus: sweph.constants.SE_VENUS,
  saturn: sweph.constants.SE_SATURN,
} as const;

const SIDEREAL_MODES: Record<Ayanamsa, number> = {
  lahiri: sweph.constants.SE_SIDM_LAHIRI,
  raman: sweph.constants.SE_SIDM_RAMAN,
  krishnamurti: sweph.constants.SE_SIDM_KRISHNAMURTI,
  yukteshwar: sweph.constants.SE_SIDM_YUKTESHWAR,
  true_citra: sweph.constants.SE_SIDM_TRUE_CITRA,
};

export type EphemerisBody = keyof typeof BODY_IDS | "rahu";

export type BodyCoordinates = {
  longitude: number;
  latitude: number;
  distance_au: number;
  speed_longitude: number;
  flags: number;
};

let pathConfigured = false;

export function ephemerisDirectory(): string {
  return EPHE_DIR;
}

export function ensureEphemeris(): void {
  const missing = EPHEMERIS_FILES.filter((file) => !existsSync(join(EPHE_DIR, file)));
  if (missing.length > 0) {
    throw new EngineError(
      "EPHEMERIS_MISSING",
      `Missing Swiss Ephemeris files: ${missing.join(", ")}. Run bun run fetch-ephe.`,
    );
  }

  if (!pathConfigured) {
    sweph.set_ephe_path(EPHE_DIR);
    pathConfigured = true;
  }
}

export function setAyanamsa(ayanamsa: Ayanamsa): void {
  sweph.set_sid_mode(SIDEREAL_MODES[ayanamsa], 0, 0);
}

export function setLahiri(): void {
  setAyanamsa("lahiri");
}

export function libraryVersion(): string {
  return sweph.version();
}

export function houseSystemName(code: string): string {
  return sweph.house_name(code);
}

export function julianDayUt(
  year: number,
  month: number,
  day: number,
  hourDecimal: number,
): number {
  return sweph.julday(year, month, day, hourDecimal, sweph.constants.SE_GREG_CAL);
}

export function julianDayFromUtc(utcIso: string): { jd_ut: number; jd_tt: number } {
  const instant = Temporal.Instant.from(utcIso);
  const utc = instant.toZonedDateTimeISO("UTC");
  const seconds = utc.second + utc.millisecond / 1000 + utc.microsecond / 1_000_000;
  const converted = sweph.utc_to_jd(
    utc.year,
    utc.month,
    utc.day,
    utc.hour,
    utc.minute,
    seconds,
    sweph.constants.SE_GREG_CAL,
  );
  if (converted.flag !== sweph.constants.OK) {
    throw new EngineError("JULIAN_DAY", converted.error || "Failed to convert UTC to Julian Day");
  }
  return { jd_tt: converted.data[0], jd_ut: converted.data[1] };
}

export function utcIsoFromJulianDay(jdUt: number): string {
  const date = sweph.revjul(jdUt, sweph.constants.SE_GREG_CAL);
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
  const result = sweph.get_ayanamsa_ex_ut(jdUt, sweph.constants.SEFLG_SWIEPH);
  if (result.flag === sweph.constants.ERR) {
    throw new EngineError("AYANAMSA", result.error || "Failed to compute ayanamsa");
  }
  return result.data;
}

function siderealFlags(): number {
  return sweph.constants.SEFLG_SWIEPH | sweph.constants.SEFLG_SPEED | sweph.constants.SEFLG_SIDEREAL;
}

function readCalc(jdUt: number, bodyId: number): BodyCoordinates {
  const flags = siderealFlags();
  const result = sweph.calc_ut(jdUt, bodyId, flags);
  if (result.flag === sweph.constants.ERR) {
    throw new EngineError("EPHEMERIS_CALC", result.error || "Ephemeris calculation failed");
  }
  if ((result.flag & sweph.constants.SEFLG_SWIEPH) === 0) {
    throw new EngineError(
      "EPHEMERIS_FALLBACK",
      result.error || "Swiss Ephemeris files were not used for this calculation",
    );
  }
  return {
    longitude: normalizeLongitude(result.data[0]),
    latitude: result.data[1],
    distance_au: result.data[2],
    speed_longitude: result.data[3],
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
    const nodeId = nodeMode === "true" ? sweph.constants.SE_TRUE_NODE : sweph.constants.SE_MEAN_NODE;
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
  const result = sweph.houses_ex(jdUt, sweph.constants.SEFLG_SIDEREAL, latitude, longitude, "W");
  if (result.flag !== sweph.constants.OK) {
    throw new EngineError("LAGNA", "Failed to compute sidereal ascendant");
  }
  return normalizeLongitude(result.data.points[0]);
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
  const result = sweph.houses_ex(jdUt, sweph.constants.SEFLG_SIDEREAL, latitude, longitude, "S");
  if (result.flag !== sweph.constants.OK) {
    throw new EngineError("HOUSES", "Failed to compute Sripati cusps");
  }
  return result.data.houses.map((cusp) => normalizeLongitude(cusp));
}

function riseOrSet(
  jdUt: number,
  latitude: number,
  longitude: number,
  kind: "rise" | "set",
): number {
  ensureEphemeris();
  const result = sweph.rise_trans(
    jdUt,
    sweph.constants.SE_SUN,
    null,
    sweph.constants.SEFLG_SWIEPH,
    (kind === "rise" ? sweph.constants.SE_CALC_RISE : sweph.constants.SE_CALC_SET) |
      sweph.constants.SE_BIT_DISC_CENTER,
    [longitude, latitude, 0],
    0,
    0,
  );
  if (result.flag !== sweph.constants.OK) {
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
  const result = sweph.calc_ut(
    jdUt,
    BODY_IDS[body],
    sweph.constants.SEFLG_SWIEPH | sweph.constants.SEFLG_EQUATORIAL,
  );
  if (result.flag === sweph.constants.ERR) {
    throw new EngineError("DECLINATION", result.error || "Failed to compute declination");
  }
  return result.data[1];
}

export function meanLongitudeTropical(jdTt: number, body: Exclude<EphemerisBody, "rahu">): number {
  ensureEphemeris();
  if (body === "sun") {
    const earth = sweph.get_orbital_elements(jdTt, sweph.constants.SE_EARTH, sweph.constants.SEFLG_SWIEPH);
    if (earth.flag !== sweph.constants.OK) {
      throw new EngineError("MEAN_LONGITUDE", earth.error || "Failed to compute mean solar longitude");
    }
    return normalizeLongitude(earth.data[9] + 180);
  }
  const result = sweph.get_orbital_elements(jdTt, BODY_IDS[body], sweph.constants.SEFLG_SWIEPH);
  if (result.flag !== sweph.constants.OK) {
    throw new EngineError("MEAN_LONGITUDE", result.error || "Failed to compute mean longitude");
  }
  return normalizeLongitude(result.data[9]);
}

export function equationOfTimeDays(jdUt: number): number {
  ensureEphemeris();
  const result = sweph.time_equ(jdUt);
  if (result.flag !== sweph.constants.OK) {
    throw new EngineError("EQUATION_OF_TIME", result.error || "Failed to compute equation of time");
  }
  return result.data;
}
