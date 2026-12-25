import { CLASSICAL_GRAHAS } from "../constants.ts";
import type { ChartResult, Graha, GrahaPosition, Rashi } from "../types.ts";
import { wholeSignHouse } from "./bhava.ts";

const MANGLIK_HOUSES = new Set([1, 2, 4, 7, 8, 12]);
const KAAL_SARP_NAMES = [
  "Ananta",
  "Kulika",
  "Vasuki",
  "Shankhapala",
  "Padma",
  "Mahapadma",
  "Takshaka",
  "Karkotaka",
  "Shankhachuda",
  "Ghataka",
  "Vishadhara",
  "Sheshanaga",
] as const;

export type DoshaStatus = "present" | "absent" | "cancelled" | "indeterminate";

export type MangalDoshaResult = {
  rule_id: "mangal_dosha";
  version: "1";
  status: DoshaStatus;
  houses_from_lagna: number;
  houses_from_moon: number;
  houses_from_venus: number;
  manglik_references: Array<"lagna" | "chandra" | "shukra">;
  cancellations: string[];
  evidence: Record<string, string | number | boolean | string[]>;
};

export type KaalSarpResult = {
  rule_id: "kaal_sarp";
  version: "1";
  status: DoshaStatus;
  type: string | null;
  rahu_house: number;
  direction: "rahu_to_ketu" | "ketu_to_rahu" | null;
  evidence: Record<string, string | number | boolean | string[]>;
};

function requireGraha(grahas: GrahaPosition[], name: Graha): GrahaPosition {
  const found = grahas.find((graha) => graha.graha === name);
  if (!found) throw new Error(`Missing ${name}`);
  return found;
}

function lagnaDependent(status: DoshaStatus, timeQuality: ChartResult["birth_input"]["time_quality"]): DoshaStatus {
  return timeQuality === "unknown" ? "indeterminate" : status;
}

export function calculateMangalDosha(chart: ChartResult): MangalDoshaResult {
  const mangala = requireGraha(chart.grahas, "Mangala");
  const moon = requireGraha(chart.grahas, "Chandra");
  const venus = requireGraha(chart.grahas, "Shukra");
  const guru = requireGraha(chart.grahas, "Guru");
  const fromLagna = wholeSignHouse(mangala.rashi_index, chart.lagna.rashi_index);
  const fromMoon = wholeSignHouse(mangala.rashi_index, moon.rashi_index);
  const fromVenus = wholeSignHouse(mangala.rashi_index, venus.rashi_index);
  const references: MangalDoshaResult["manglik_references"] = [];
  if (MANGLIK_HOUSES.has(fromLagna)) references.push("lagna");
  if (MANGLIK_HOUSES.has(fromMoon)) references.push("chandra");
  if (MANGLIK_HOUSES.has(fromVenus)) references.push("shukra");

  const cancellations: string[] = [];
  if (references.length > 0) {
    const ownOrExalted: Rashi[] = ["Mesha", "Vrishchika", "Makara"];
    if (ownOrExalted.includes(mangala.rashi)) {
      cancellations.push("Mangala occupies Mesha, Vrishchika, or Makara");
    }
    if (mangala.rashi === guru.rashi) {
      cancellations.push("Guru occupies the same rashi as Mangala");
    }
    if (fromLagna === 2 && (mangala.rashi === "Mithuna" || mangala.rashi === "Kanya")) {
      cancellations.push("Mangala occupies the 2nd house in Mithuna or Kanya");
    }
  }

  const base: DoshaStatus =
    references.length === 0 ? "absent" : cancellations.length > 0 ? "cancelled" : "present";

  return {
    rule_id: "mangal_dosha",
    version: "1",
    status: lagnaDependent(base, chart.birth_input.time_quality),
    houses_from_lagna: fromLagna,
    houses_from_moon: fromMoon,
    houses_from_venus: fromVenus,
    manglik_references: references,
    cancellations,
    evidence: {
      mangala_rashi: mangala.rashi,
      mangala_house: fromLagna,
      moon_rashi: moon.rashi,
      venus_rashi: venus.rashi,
      references,
    },
  };
}

function arcContains(start: number, end: number, longitude: number): boolean {
  const span = (end - start + 360) % 360;
  const offset = (longitude - start + 360) % 360;
  return offset > 0 && offset < span;
}

export function calculateKaalSarp(chart: ChartResult): KaalSarpResult {
  const rahu = requireGraha(chart.grahas, "Rahu");
  const ketu = requireGraha(chart.grahas, "Ketu");
  const classical = chart.grahas.filter((graha) =>
    (CLASSICAL_GRAHAS as readonly string[]).includes(graha.graha),
  );
  const rahuToKetu = classical.every((graha) => arcContains(rahu.longitude, ketu.longitude, graha.longitude));
  const ketuToRahu = classical.every((graha) => arcContains(ketu.longitude, rahu.longitude, graha.longitude));
  const rahuHouse = wholeSignHouse(rahu.rashi_index, chart.lagna.rashi_index);
  const present = rahuToKetu || ketuToRahu;
  const type = present ? (KAAL_SARP_NAMES[rahuHouse - 1] ?? null) : null;
  const base: DoshaStatus = present ? "present" : "absent";

  return {
    rule_id: "kaal_sarp",
    version: "1",
    status: lagnaDependent(base, chart.birth_input.time_quality),
    type,
    rahu_house: rahuHouse,
    direction: rahuToKetu ? "rahu_to_ketu" : ketuToRahu ? "ketu_to_rahu" : null,
    evidence: {
      rahu_rashi: rahu.rashi,
      ketu_rashi: ketu.rashi,
      classical_rashis: classical.map((graha) => `${graha.graha}:${graha.rashi}`),
    },
  };
}
