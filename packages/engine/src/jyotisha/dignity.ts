import {
  COMBUSTION_ORBS,
  DEBILITATION_RASHI,
  DEEP_EXALTATION_DEGREE,
  EXALTATION_RASHI,
  MOOLATRIKONA,
  NAISARGIKA_ENEMIES,
  NAISARGIKA_FRIENDS,
  NODE_DEBILITATION_RASHI,
  NODE_EXALTATION_RASHI,
  RASHI_LORDS,
} from "../constants.ts";
import { angularDistance, normalizeLongitude } from "../math/angles.ts";
import type {
  ClassicalGraha,
  GrahaPosition,
  NaisargikaRelation,
  PanchadhaRelation,
  PlanetaryCondition,
  TatkalikaRelation,
} from "@vedic-astro/shared";
import { rashiFromIndex } from "./rashi.ts";

function isClassical(graha: GrahaPosition["graha"]): graha is ClassicalGraha {
  return graha !== "Rahu" && graha !== "Ketu";
}

export function naisargikaRelation(graha: ClassicalGraha, other: ClassicalGraha): NaisargikaRelation {
  if (graha === other) return "swa";
  if ((NAISARGIKA_FRIENDS[graha] as readonly ClassicalGraha[]).includes(other)) return "friend";
  if ((NAISARGIKA_ENEMIES[graha] as readonly ClassicalGraha[]).includes(other)) return "enemy";
  return "neutral";
}

export function tatkalikaRelation(from: GrahaPosition, to: GrahaPosition): TatkalikaRelation {
  if (from.graha === to.graha) return "swa";
  const offset = (to.rashi_index - from.rashi_index + 12) % 12;
  return offset === 1 || offset === 2 || offset === 3 || offset === 9 || offset === 10 || offset === 11
    ? "friend"
    : "enemy";
}

export function panchadhaRelation(
  naisargika: NaisargikaRelation,
  tatkalika: TatkalikaRelation,
): PanchadhaRelation {
  if (naisargika === "swa" || tatkalika === "swa") return "swa";
  if (tatkalika === "friend" && naisargika === "friend") return "adhi_mitra";
  if (tatkalika === "friend" && naisargika === "neutral") return "mitra";
  if (tatkalika === "friend" && naisargika === "enemy") return "sama";
  if (tatkalika === "enemy" && naisargika === "friend") return "sama";
  if (tatkalika === "enemy" && naisargika === "neutral") return "shatru";
  return "adhi_shatru";
}

export function compoundRelation(
  graha: ClassicalGraha,
  other: ClassicalGraha,
  grahas: GrahaPosition[],
): PanchadhaRelation {
  if (graha === other) return "swa";
  const from = grahas.find((item) => item.graha === graha);
  const to = grahas.find((item) => item.graha === other);
  if (!from || !to) {
    throw new Error(`Missing graha for friendship ${graha}/${other}`);
  }
  return panchadhaRelation(naisargikaRelation(graha, other), tatkalikaRelation(from, to));
}

function inMoolatrikona(graha: ClassicalGraha, position: GrahaPosition): boolean {
  const range = MOOLATRIKONA[graha];
  return position.rashi === range.rashi && position.degree_in_rashi >= range.start && position.degree_in_rashi < range.end;
}

export function planetaryConditions(grahas: GrahaPosition[]): PlanetaryCondition[] {
  const sun = grahas.find((graha) => graha.graha === "Surya");
  if (!sun) {
    throw new Error("Surya missing");
  }

  return grahas.map((graha) => {
    const dignity: PlanetaryCondition["dignity"] = [];
    const sign_lord = RASHI_LORDS[graha.rashi];
    let naisargika_relation: NaisargikaRelation | null = null;
    let tatkalika_relation: TatkalikaRelation | null = null;
    let panchadha_relation: PanchadhaRelation | null = null;
    let deep_exaltation_longitude: number | null = null;
    let combust = false;
    let combustion_distance: number | null = null;
    let combustion_orb: number | null = null;

    if (graha.graha === "Rahu" || graha.graha === "Ketu") {
      if (NODE_EXALTATION_RASHI[graha.graha] === graha.rashi) dignity.push("uchcha");
      if (NODE_DEBILITATION_RASHI[graha.graha] === graha.rashi) dignity.push("neecha");
    } else {
      const classical = graha.graha;
      if (EXALTATION_RASHI[classical] === graha.rashi) dignity.push("uchcha");
      if (DEBILITATION_RASHI[classical] === graha.rashi) dignity.push("neecha");
      if (inMoolatrikona(classical, graha)) dignity.push("moolatrikona");
      if (RASHI_LORDS[graha.rashi] === classical) dignity.push("swakshetra");

      const exaltationIndex = [
        "Mesha",
        "Vrishabha",
        "Mithuna",
        "Karka",
        "Simha",
        "Kanya",
        "Tula",
        "Vrishchika",
        "Dhanu",
        "Makara",
        "Kumbha",
        "Meena",
      ].indexOf(EXALTATION_RASHI[classical]);
      deep_exaltation_longitude = normalizeLongitude(exaltationIndex * 30 + DEEP_EXALTATION_DEGREE[classical]);

      const lordPosition = grahas.find((item) => item.graha === sign_lord);
      if (!lordPosition) {
        throw new Error(`Missing sign lord ${sign_lord}`);
      }
      naisargika_relation = naisargikaRelation(classical, sign_lord);
      tatkalika_relation = tatkalikaRelation(graha, lordPosition);
      panchadha_relation = panchadhaRelation(naisargika_relation, tatkalika_relation);

      if (classical !== "Surya") {
        const orbs = COMBUSTION_ORBS[classical];
        combustion_orb = graha.retrograde ? orbs.retrograde : orbs.direct;
        combustion_distance = angularDistance(graha.longitude, sun.longitude);
        combust = combustion_distance <= combustion_orb;
      }
    }

    return {
      graha: graha.graha,
      dignity,
      retrograde: graha.retrograde,
      combust,
      combustion_distance,
      combustion_orb,
      deep_exaltation_longitude,
      naisargika_relation,
      tatkalika_relation,
      panchadha_relation,
      sign_lord,
    };
  });
}

export function isClassicalGraha(graha: GrahaPosition["graha"]): graha is ClassicalGraha {
  return isClassical(graha);
}

export function debilitationLongitude(graha: ClassicalGraha): number {
  const rashi = DEBILITATION_RASHI[graha];
  const index = [
    "Mesha",
    "Vrishabha",
    "Mithuna",
    "Karka",
    "Simha",
    "Kanya",
    "Tula",
    "Vrishchika",
    "Dhanu",
    "Makara",
    "Kumbha",
    "Meena",
  ].indexOf(rashi);
  return normalizeLongitude(index * 30 + DEEP_EXALTATION_DEGREE[graha]);
}

