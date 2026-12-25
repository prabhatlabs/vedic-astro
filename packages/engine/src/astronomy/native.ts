import { existsSync } from "node:fs";
import { join } from "node:path";
import sweph from "sweph";
import { EPHEMERIS_FILES } from "../constants.ts";
import { EngineError } from "../errors.ts";
import type { Ayanamsa } from "@vedic-astro/shared";
import type { EphemerisAdapter } from "./adapter.ts";
import {
  SE_GREG_CAL,
  SE_SIDM_KRISHNAMURTI,
  SE_SIDM_LAHIRI,
  SE_SIDM_RAMAN,
  SE_SIDM_TRUE_CITRA,
  SE_SIDM_YUKTESHWAR,
  SE_SUN,
  SEFLG_SIDEREAL,
  SEFLG_SWIEPH,
} from "./swe-ids.ts";

const EPHE_DIR = join(import.meta.dir, "..", "..", "ephe");

const SIDEREAL_MODES: Record<Ayanamsa, number> = {
  lahiri: SE_SIDM_LAHIRI,
  raman: SE_SIDM_RAMAN,
  krishnamurti: SE_SIDM_KRISHNAMURTI,
  yukteshwar: SE_SIDM_YUKTESHWAR,
  true_citra: SE_SIDM_TRUE_CITRA,
};

let pathConfigured = false;

export const nativeEphemerisAdapter: EphemerisAdapter = {
  directory() {
    return EPHE_DIR;
  },

  ensureReady() {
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
  },

  setSidMode(ayanamsa) {
    sweph.set_sid_mode(SIDEREAL_MODES[ayanamsa], 0, 0);
  },

  version() {
    return sweph.version();
  },

  houseName(code) {
    return sweph.house_name(code);
  },

  julday(year, month, day, hourDecimal) {
    return sweph.julday(year, month, day, hourDecimal, SE_GREG_CAL);
  },

  utcToJd(year, month, day, hour, minute, seconds) {
    const converted = sweph.utc_to_jd(year, month, day, hour, minute, seconds, SE_GREG_CAL);
    if (converted.flag !== sweph.constants.OK) {
      throw new EngineError("JULIAN_DAY", converted.error || "Failed to convert UTC to Julian Day");
    }
    const jdTt = converted.data[0];
    const jdUt = converted.data[1];
    if (jdTt === undefined || jdUt === undefined) {
      throw new EngineError("JULIAN_DAY", "Failed to convert UTC to Julian Day");
    }
    return { jd_tt: jdTt, jd_ut: jdUt };
  },

  revjul(jdUt) {
    const date = sweph.revjul(jdUt, SE_GREG_CAL);
    return { year: date.year, month: date.month, day: date.day, hour: date.hour };
  },

  ayanamsaExUt(jdUt) {
    const result = sweph.get_ayanamsa_ex_ut(jdUt, SEFLG_SWIEPH);
    return { flag: result.flag, data: result.data, error: result.error };
  },

  calcUt(jdUt, bodyId, flags) {
    const result = sweph.calc_ut(jdUt, bodyId, flags);
    return { flag: result.flag, data: [...result.data], error: result.error };
  },

  housesEx(jdUt, latitude, longitude, hsys) {
    const result = sweph.houses_ex(jdUt, SEFLG_SIDEREAL, latitude, longitude, hsys);
    return {
      flag: result.flag,
      ascendant: result.data.points[0] ?? 0,
      cusps: [...result.data.houses],
    };
  },

  riseTrans(jdUt, latitude, longitude, rsmi) {
    const result = sweph.rise_trans(
      jdUt,
      SE_SUN,
      null,
      SEFLG_SWIEPH,
      rsmi,
      [longitude, latitude, 0],
      0,
      0,
    );
    return { flag: result.flag, data: result.data, error: result.error };
  },

  orbitalMeanLongitude(jdTt, bodyId) {
    const result = sweph.get_orbital_elements(jdTt, bodyId, SEFLG_SWIEPH);
    if (result.flag !== sweph.constants.OK) {
      throw new EngineError("MEAN_LONGITUDE", result.error || "Failed to compute mean longitude");
    }
    const meanLongitude = result.data[9];
    if (meanLongitude === undefined) {
      throw new EngineError("MEAN_LONGITUDE", "Failed to compute mean longitude");
    }
    return meanLongitude;
  },

  timeEqu(jdUt) {
    const result = sweph.time_equ(jdUt);
    return { flag: result.flag, data: result.data, error: result.error };
  },

  provenance() {
    return {
      library: "sweph",
      ephemeris: "swiss_ephemeris_se1",
      ephemeris_files: [...EPHEMERIS_FILES],
    };
  },
};
