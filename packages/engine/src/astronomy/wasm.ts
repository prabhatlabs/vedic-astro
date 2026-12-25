import initSwe3, { type Swe3 } from "swe3wasm";
import { EngineError } from "../errors.ts";
import type { Ayanamsa } from "@vedic-astro/shared";
import { setEphemerisAdapter, type EphemerisAdapter } from "./adapter.ts";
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

const SIDEREAL_MODES: Record<Ayanamsa, number> = {
  lahiri: SE_SIDM_LAHIRI,
  raman: SE_SIDM_RAMAN,
  krishnamurti: SE_SIDM_KRISHNAMURTI,
  yukteshwar: SE_SIDM_YUKTESHWAR,
  true_citra: SE_SIDM_TRUE_CITRA,
};

const BUILTIN_FILES = ["sepl_12", "sepl_18", "semo_12", "semo_18"];

export type WasmModuleArg = Record<string, unknown>;

function createWasmAdapter(swe: Swe3): EphemerisAdapter {
  return {
    directory() {
      return "swe3wasm-builtin";
    },

    ensureReady() {
      // swe3wasm embeds Swiss Ephemeris 1200-2400; no filesystem path is required.
    },

    setSidMode(ayanamsa) {
      swe.set_sid_mode(SIDEREAL_MODES[ayanamsa], 0, 0);
    },

    version() {
      return swe.version();
    },

    houseName(code) {
      return swe.house_name(code) ?? "";
    },

    julday(year, month, day, hourDecimal) {
      return swe.julday(year, month, day, hourDecimal, SE_GREG_CAL);
    },

    utcToJd(year, month, day, hour, minute, seconds) {
      const converted = swe.utc_to_jd(year, month, day, hour, minute, seconds, SE_GREG_CAL);
      if (converted.retflag !== swe.OK) {
        throw new EngineError("JULIAN_DAY", converted.serr || "Failed to convert UTC to Julian Day");
      }
      return { jd_tt: converted.dret[0] ?? 0, jd_ut: converted.dret[1] ?? 0 };
    },

    revjul(jdUt) {
      const date = swe.revjul(jdUt, SE_GREG_CAL);
      return { year: date.jyear, month: date.jmon, day: date.jday, hour: date.jut };
    },

    ayanamsaExUt(jdUt) {
      const result = swe.get_ayanamsa_ex_ut(jdUt, SEFLG_SWIEPH);
      return { flag: result.retflag, data: result.daya, error: result.serr };
    },

    calcUt(jdUt, bodyId, flags) {
      const result = swe.calc_ut(jdUt, bodyId, flags);
      return { flag: result.retflag, data: [...result.xx], error: result.serr };
    },

    housesEx(jdUt, latitude, longitude, hsys) {
      const result = swe.houses_ex(jdUt, SEFLG_SIDEREAL, latitude, longitude, hsys);
      return {
        flag: result.retflag,
        ascendant: result.ascmc[0] ?? 0,
        cusps: result.cusps.slice(1, 13),
      };
    },

    riseTrans(jdUt, latitude, longitude, rsmi) {
      const result = swe.rise_trans(
        jdUt,
        SE_SUN,
        null,
        SEFLG_SWIEPH,
        rsmi,
        [longitude, latitude, 0],
        0,
        0,
      );
      return { flag: result.retflag, data: result.tret, error: result.serr };
    },

    orbitalMeanLongitude(jdTt, bodyId) {
      const result = swe.get_orbital_elements(jdTt, bodyId, SEFLG_SWIEPH);
      if (result.retflag !== swe.OK) {
        throw new EngineError("MEAN_LONGITUDE", result.serr || "Failed to compute mean longitude");
      }
      return result.dret[9] ?? 0;
    },

    timeEqu(jdUt) {
      const result = swe.time_equ(jdUt);
      return { flag: result.retflag, data: result.te, error: result.serr };
    },

    provenance() {
      return {
        library: "swe3wasm",
        ephemeris: "swiss_ephemeris_builtin",
        ephemeris_files: [...BUILTIN_FILES],
      };
    },
  };
}

let ready: Promise<void> | undefined;

export async function initWasmEphemeris(moduleArg?: WasmModuleArg): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const swe = await initSwe3(moduleArg);
      setEphemerisAdapter(createWasmAdapter(swe));
    })();
  }
  await ready;
}
