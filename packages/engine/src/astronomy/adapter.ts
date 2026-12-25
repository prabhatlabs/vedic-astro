import { EngineError } from "../errors.ts";
import type { Ayanamsa } from "@vedic-astro/shared";

export type DateParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
};

export type CalcResult = {
  flag: number;
  data: number[];
  error: string;
};

export type HousesResult = {
  flag: number;
  ascendant: number;
  cusps: number[];
};

export type RiseResult = {
  flag: number;
  data: number;
  error: string;
};

export type EphemerisProvenance = {
  library: "sweph" | "swe3wasm";
  ephemeris: "swiss_ephemeris_se1" | "swiss_ephemeris_builtin";
  ephemeris_files: string[];
};

export type EphemerisAdapter = {
  directory(): string;
  ensureReady(): void;
  setSidMode(ayanamsa: Ayanamsa): void;
  version(): string;
  houseName(code: string): string;
  julday(year: number, month: number, day: number, hourDecimal: number): number;
  utcToJd(
    year: number,
    month: number,
    day: number,
    hour: number,
    minute: number,
    seconds: number,
  ): { jd_tt: number; jd_ut: number };
  revjul(jdUt: number): DateParts;
  ayanamsaExUt(jdUt: number): { flag: number; data: number; error: string };
  calcUt(jdUt: number, bodyId: number, flags: number): CalcResult;
  housesEx(jdUt: number, latitude: number, longitude: number, hsys: string): HousesResult;
  riseTrans(
    jdUt: number,
    latitude: number,
    longitude: number,
    rsmi: number,
  ): RiseResult;
  orbitalMeanLongitude(jdTt: number, bodyId: number): number;
  timeEqu(jdUt: number): { flag: number; data: number; error: string };
  provenance(): EphemerisProvenance;
};

let adapter: EphemerisAdapter | undefined;

export function setEphemerisAdapter(next: EphemerisAdapter): void {
  adapter = next;
}

export function getEphemerisAdapter(): EphemerisAdapter {
  if (!adapter) {
    throw new EngineError("EPHEMERIS_UNAVAILABLE", "Ephemeris backend is not initialized");
  }
  return adapter;
}
