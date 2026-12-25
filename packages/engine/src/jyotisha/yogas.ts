import { CLASSICAL_GRAHAS, RASHI_LORDS } from "../constants.ts";
import type {
  ClassicalGraha,
  GrahaPosition,
  LagnaPosition,
  PlanetaryCondition,
  TimeQuality,
  YogaResult,
  YogaStatus,
} from "@vedic-astro/shared";
import { wholeSignHouse } from "./bhava.ts";
import { rashiFromIndex, rashiModality } from "./rashi.ts";

function requireGraha(grahas: GrahaPosition[], name: GrahaPosition["graha"]): GrahaPosition {
  const found = grahas.find((graha) => graha.graha === name);
  if (!found) throw new Error(`Missing ${name}`);
  return found;
}

function condition(grahas: GrahaPosition[], name: GrahaPosition["graha"], conditions: PlanetaryCondition[]): PlanetaryCondition {
  const found = conditions.find((item) => item.graha === name);
  if (!found) throw new Error(`Missing condition ${name}`);
  void grahas;
  return found;
}

function associated(a: GrahaPosition, b: GrahaPosition): boolean {
  if (a.rashi_index === b.rashi_index) return true;
  if ((a.rashi_index + 6) % 12 === b.rashi_index) return true;
  return false;
}

function exchange(a: GrahaPosition, b: GrahaPosition, conditions: PlanetaryCondition[]): boolean {
  const aCond = conditions.find((item) => item.graha === a.graha);
  const bCond = conditions.find((item) => item.graha === b.graha);
  return aCond?.sign_lord === b.graha && bCond?.sign_lord === a.graha;
}

function lagnaDependentStatus(base: YogaStatus, timeQuality: TimeQuality): YogaStatus {
  return timeQuality === "unknown" ? "indeterminate" : base;
}

function yoga(
  rule_id: string,
  name: string,
  source: string,
  status: YogaStatus,
  conditions: string[],
  cancellations: string[],
  evidence: YogaResult["evidence"],
): YogaResult {
  return { rule_id, version: "1", name, source, status, conditions, cancellations, evidence };
}

export function calculateYogas(args: {
  grahas: GrahaPosition[];
  lagna: LagnaPosition;
  conditions: PlanetaryCondition[];
  timeQuality: TimeQuality;
}): YogaResult[] {
  const results: YogaResult[] = [];
  const moon = requireGraha(args.grahas, "Chandra");
  const sun = requireGraha(args.grahas, "Surya");
  const guru = requireGraha(args.grahas, "Guru");
  const budha = requireGraha(args.grahas, "Budha");
  const mangala = requireGraha(args.grahas, "Mangala");
  const guruHouseFromMoon = wholeSignHouse(guru.rashi_index, moon.rashi_index);
  const guruKendraFromMoon = [1, 4, 7, 10].includes(guruHouseFromMoon);
  const guruCond = condition(args.grahas, "Guru", args.conditions);
  const gajaCancel = guruCond.combust || guruCond.dignity.includes("neecha");
  results.push(
    yoga(
      "gajakesari",
      "Gajakesari",
      "Parashari",
      guruKendraFromMoon && !gajaCancel ? "present" : "absent",
      ["Guru occupies a kendra from Chandra"],
      ["Guru is combust or debilitated"],
      {
        guru_house_from_moon: guruHouseFromMoon,
        guru_combust: guruCond.combust,
        guru_dignity: guruCond.dignity,
      },
    ),
  );

  results.push(
    yoga(
      "budhaditya",
      "Budhaditya",
      "Parashari",
      sun.rashi === budha.rashi ? "present" : "absent",
      ["Surya and Budha occupy the same rashi"],
      [],
      { surya_rashi: sun.rashi, budha_rashi: budha.rashi },
    ),
  );

  const mahapurusha: Array<{ id: string; name: string; graha: ClassicalGraha }> = [
    { id: "ruchaka", name: "Ruchaka", graha: "Mangala" },
    { id: "bhadra", name: "Bhadra", graha: "Budha" },
    { id: "hamsa", name: "Hamsa", graha: "Guru" },
    { id: "malavya", name: "Malavya", graha: "Shukra" },
    { id: "sasa", name: "Sasa", graha: "Shani" },
  ];
  for (const item of mahapurusha) {
    const position = requireGraha(args.grahas, item.graha);
    const cond = condition(args.grahas, item.graha, args.conditions);
    const house = wholeSignHouse(position.rashi_index, args.lagna.rashi_index);
    const kendra = [1, 4, 7, 10].includes(house);
    const dignified = cond.dignity.includes("swakshetra") || cond.dignity.includes("uchcha");
    const cancelled = cond.combust || cond.dignity.includes("neecha");
    const present = kendra && dignified && !cancelled;
    results.push(
      yoga(
        item.id,
        item.name,
        "Parashari Pancha Mahapurusha",
        lagnaDependentStatus(present ? "present" : "absent", args.timeQuality),
        [`${item.graha} in kendra from Lagna`, `${item.graha} in own or exaltation rashi`],
        [`${item.graha} is combust or debilitated`],
        {
          house,
          rashi: position.rashi,
          dignity: cond.dignity,
          combust: cond.combust,
        },
      ),
    );
  }

  results.push(
    yoga(
      "chandra_mangala",
      "Chandra-Mangala",
      "Parashari",
      moon.rashi === mangala.rashi ? "present" : "absent",
      ["Chandra and Mangala occupy the same rashi"],
      [],
      { chandra_rashi: moon.rashi, mangala_rashi: mangala.rashi },
    ),
  );

  const companions = args.grahas.filter(
    (graha) =>
      graha.graha !== "Surya" &&
      graha.graha !== "Chandra" &&
      graha.graha !== "Rahu" &&
      graha.graha !== "Ketu",
  );
  const second = companions.filter((graha) => wholeSignHouse(graha.rashi_index, moon.rashi_index) === 2);
  const twelfth = companions.filter((graha) => wholeSignHouse(graha.rashi_index, moon.rashi_index) === 12);
  results.push(
    yoga("sunapha", "Sunapha", "Parashari Chandra yoga", second.length > 0 ? "present" : "absent", [
      "A graha other than Surya, Rahu, and Ketu occupies the 2nd from Chandra",
    ], [], { grahas: second.map((graha) => graha.graha) }),
  );
  results.push(
    yoga("anapha", "Anapha", "Parashari Chandra yoga", twelfth.length > 0 ? "present" : "absent", [
      "A graha other than Surya, Rahu, and Ketu occupies the 12th from Chandra",
    ], [], { grahas: twelfth.map((graha) => graha.graha) }),
  );
  results.push(
    yoga(
      "durudhara",
      "Durudhara",
      "Parashari Chandra yoga",
      second.length > 0 && twelfth.length > 0 ? "present" : "absent",
      ["Grahas occupy both the 2nd and 12th from Chandra"],
      [],
      { second: second.map((graha) => graha.graha), twelfth: twelfth.map((graha) => graha.graha) },
    ),
  );
  results.push(
    yoga(
      "kemadruma",
      "Kemadruma",
      "Parashari Chandra yoga",
      second.length === 0 && twelfth.length === 0 ? "present" : "absent",
      ["No graha other than Surya, Rahu, and Ketu occupies the 2nd or 12th from Chandra"],
      [],
      { second: second.map((graha) => graha.graha), twelfth: twelfth.map((graha) => graha.graha) },
    ),
  );

  const kendraHouses = [1, 4, 7, 10];
  const trikonaHouses = [1, 5, 9];
  const lordOfHouse = (house: number): ClassicalGraha => {
    return RASHI_LORDS[rashiFromIndex(args.lagna.rashi_index + house - 1)];
  };

  const rajaPairs: string[] = [];
  for (const kendra of kendraHouses) {
    for (const trikona of trikonaHouses) {
      const aName = lordOfHouse(kendra);
      const bName = lordOfHouse(trikona);
      const a = requireGraha(args.grahas, aName);
      const b = requireGraha(args.grahas, bName);
      const yogakaraka = aName === bName && kendra !== trikona;
      if (yogakaraka || associated(a, b) || exchange(a, b, args.conditions)) {
        rajaPairs.push(`${aName}/${bName}:${kendra}-${trikona}`);
      }
    }
  }
  results.push(
    yoga(
      "raja",
      "Raja",
      "Parashari",
      lagnaDependentStatus(rajaPairs.length > 0 ? "present" : "absent", args.timeQuality),
      ["A kendra lord and a trikona lord are associated by conjunction, mutual 7th, exchange, or yogakaraka ownership"],
      [],
      { pairs: rajaPairs },
    ),
  );

  const lord2 = requireGraha(args.grahas, lordOfHouse(2));
  const lord11 = requireGraha(args.grahas, lordOfHouse(11));
  const dhana =
    lord2.graha === lord11.graha || associated(lord2, lord11) || exchange(lord2, lord11, args.conditions);
  results.push(
    yoga(
      "dhana",
      "Dhana",
      "Parashari",
      lagnaDependentStatus(dhana ? "present" : "absent", args.timeQuality),
      ["2nd and 11th lords are associated by conjunction, mutual 7th, or exchange"],
      [],
      { lord_2: lord2.graha, lord_11: lord11.graha, lord_2_rashi: lord2.rashi, lord_11_rashi: lord11.rashi },
    ),
  );

  const classical = args.grahas.filter((graha) => (CLASSICAL_GRAHAS as readonly string[]).includes(graha.graha));
  const modalities = classical.map((graha) => rashiModality(graha.rashi_index));
  results.push(
    yoga("nabhasa_rajju", "Rajju", "Nabhasa", modalities.every((item) => item === "movable") ? "present" : "absent", [
      "All seven classical grahas occupy movable rashis",
    ], [], { modalities }),
  );
  results.push(
    yoga("nabhasa_musala", "Musala", "Nabhasa", modalities.every((item) => item === "fixed") ? "present" : "absent", [
      "All seven classical grahas occupy fixed rashis",
    ], [], { modalities }),
  );
  results.push(
    yoga("nabhasa_nala", "Nala", "Nabhasa", modalities.every((item) => item === "dual") ? "present" : "absent", [
      "All seven classical grahas occupy dual rashis",
    ], [], { modalities }),
  );

  return results;
}
