import { NAKSHATRAS, RASHI_LORDS } from "../constants.ts";
import type { ChartResult, ClassicalGraha, Nakshatra, Rashi } from "../types.ts";
import { calculateMangalDosha } from "./dosha.ts";

type Varna = "brahmin" | "kshatriya" | "vaishya" | "shudra";
type Vashya = "chatushpada" | "manava" | "jalachara" | "vanachara" | "keeta";
type Gana = "deva" | "manushya" | "rakshasa";
type Nadi = "adi" | "madhya" | "antya";
type Yoni =
  | "horse"
  | "elephant"
  | "sheep"
  | "serpent"
  | "dog"
  | "cat"
  | "rat"
  | "cow"
  | "buffalo"
  | "tiger"
  | "deer"
  | "monkey"
  | "mongoose"
  | "lion";

export type KootaScore = {
  name: string;
  score: number;
  max: number;
  detail: string;
};

export type MatchingResult = {
  rule_id: "ashtakoot";
  version: "1";
  total: number;
  max: 36;
  band: "poor" | "average" | "good" | "excellent";
  kootas: KootaScore[];
  mangal: {
    native: ReturnType<typeof calculateMangalDosha>["status"];
    partner: ReturnType<typeof calculateMangalDosha>["status"];
    compatible: boolean;
  };
};

const VARNA_RANK: Record<Varna, number> = {
  brahmin: 4,
  kshatriya: 3,
  vaishya: 2,
  shudra: 1,
};

const VARNA_BY_RASHI: Record<Rashi, Varna> = {
  Karka: "brahmin",
  Vrishchika: "brahmin",
  Meena: "brahmin",
  Mesha: "kshatriya",
  Simha: "kshatriya",
  Dhanu: "kshatriya",
  Vrishabha: "vaishya",
  Kanya: "vaishya",
  Makara: "vaishya",
  Mithuna: "shudra",
  Tula: "shudra",
  Kumbha: "shudra",
};

const VASHYA_BY_RASHI: Record<Rashi, Vashya> = {
  Mesha: "chatushpada",
  Vrishabha: "chatushpada",
  Mithuna: "manava",
  Karka: "jalachara",
  Simha: "vanachara",
  Kanya: "manava",
  Tula: "manava",
  Vrishchika: "keeta",
  Dhanu: "manava",
  Makara: "jalachara",
  Kumbha: "manava",
  Meena: "jalachara",
};

const YONI_BY_NAKSHATRA: Record<Nakshatra, Yoni> = {
  Ashwini: "horse",
  Bharani: "elephant",
  Krittika: "sheep",
  Rohini: "serpent",
  Mrigashira: "serpent",
  Ardra: "dog",
  Punarvasu: "cat",
  Pushya: "sheep",
  Ashlesha: "cat",
  Magha: "rat",
  "Purva Phalguni": "rat",
  "Uttara Phalguni": "cow",
  Hasta: "buffalo",
  Chitra: "tiger",
  Swati: "buffalo",
  Vishakha: "tiger",
  Anuradha: "deer",
  Jyeshtha: "deer",
  Mula: "dog",
  "Purva Ashadha": "monkey",
  "Uttara Ashadha": "mongoose",
  Shravana: "monkey",
  Dhanishta: "lion",
  Shatabhisha: "horse",
  "Purva Bhadrapada": "lion",
  "Uttara Bhadrapada": "cow",
  Revati: "elephant",
};

const YONI_ENEMY: Array<[Yoni, Yoni]> = [
  ["horse", "buffalo"],
  ["elephant", "lion"],
  ["sheep", "monkey"],
  ["serpent", "mongoose"],
  ["dog", "deer"],
  ["cat", "rat"],
  ["cow", "tiger"],
];

const GANA_BY_NAKSHATRA: Record<Nakshatra, Gana> = {
  Ashwini: "deva",
  Mrigashira: "deva",
  Punarvasu: "deva",
  Pushya: "deva",
  Hasta: "deva",
  Swati: "deva",
  Anuradha: "deva",
  Shravana: "deva",
  Revati: "deva",
  Bharani: "manushya",
  Rohini: "manushya",
  Ardra: "manushya",
  "Purva Phalguni": "manushya",
  "Uttara Phalguni": "manushya",
  "Purva Ashadha": "manushya",
  "Uttara Ashadha": "manushya",
  "Purva Bhadrapada": "manushya",
  "Uttara Bhadrapada": "manushya",
  Krittika: "rakshasa",
  Ashlesha: "rakshasa",
  Magha: "rakshasa",
  Chitra: "rakshasa",
  Vishakha: "rakshasa",
  Jyeshtha: "rakshasa",
  Mula: "rakshasa",
  Dhanishta: "rakshasa",
  Shatabhisha: "rakshasa",
};

const NADI_BY_NAKSHATRA: Record<Nakshatra, Nadi> = {
  Ashwini: "adi",
  Ardra: "adi",
  Punarvasu: "adi",
  "Uttara Phalguni": "adi",
  Hasta: "adi",
  Jyeshtha: "adi",
  Mula: "adi",
  Shatabhisha: "adi",
  "Purva Bhadrapada": "adi",
  Bharani: "madhya",
  Mrigashira: "madhya",
  Pushya: "madhya",
  "Purva Phalguni": "madhya",
  Chitra: "madhya",
  Anuradha: "madhya",
  "Purva Ashadha": "madhya",
  Dhanishta: "madhya",
  "Uttara Bhadrapada": "madhya",
  Krittika: "antya",
  Rohini: "antya",
  Ashlesha: "antya",
  Magha: "antya",
  Swati: "antya",
  Vishakha: "antya",
  "Uttara Ashadha": "antya",
  Shravana: "antya",
  Revati: "antya",
};

const FRIENDS: Record<ClassicalGraha, ClassicalGraha[]> = {
  Surya: ["Chandra", "Mangala", "Guru"],
  Chandra: ["Surya", "Budha"],
  Mangala: ["Surya", "Chandra", "Guru"],
  Budha: ["Surya", "Shukra"],
  Guru: ["Surya", "Chandra", "Mangala"],
  Shukra: ["Budha", "Shani"],
  Shani: ["Budha", "Shukra"],
};

function moon(chart: ChartResult) {
  const found = chart.grahas.find((graha) => graha.graha === "Chandra");
  if (!found) throw new Error("Missing Chandra");
  return found;
}

function relation(a: ClassicalGraha, b: ClassicalGraha): "friend" | "neutral" | "enemy" {
  if (a === b) return "friend";
  if (FRIENDS[a].includes(b)) return "friend";
  const enemies: Record<ClassicalGraha, ClassicalGraha[]> = {
    Surya: ["Shukra", "Shani"],
    Chandra: [],
    Mangala: ["Budha"],
    Budha: ["Chandra"],
    Guru: ["Budha", "Shukra"],
    Shukra: ["Surya", "Chandra"],
    Shani: ["Surya", "Chandra", "Mangala"],
  };
  return enemies[a].includes(b) ? "enemy" : "neutral";
}

function vashyaScore(a: Vashya, b: Vashya): number {
  if (a === b) return 2;
  if ((a === "manava" && b === "chatushpada") || (a === "chatushpada" && b === "manava")) return 1;
  if ((a === "jalachara" && b === "chatushpada") || (a === "chatushpada" && b === "jalachara")) return 1;
  if (a === "vanachara" || b === "vanachara") return 0.5;
  return 0;
}

function yoniScore(a: Yoni, b: Yoni): number {
  if (a === b) return 4;
  const enemy = YONI_ENEMY.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  return enemy ? 0 : 2;
}

function taraScore(from: number, to: number): number {
  const count = ((to - from + 27) % 27) + 1;
  const rem = count % 9;
  return rem === 3 || rem === 5 || rem === 7 ? 0 : 1.5;
}

function ganaScore(a: Gana, b: Gana): number {
  if (a === b) return 6;
  if ((a === "deva" && b === "manushya") || (a === "manushya" && b === "deva")) return 5;
  if ((a === "deva" && b === "rakshasa") || (a === "rakshasa" && b === "deva")) return 1;
  return 0;
}

function maitriScore(a: ClassicalGraha, b: ClassicalGraha): number {
  const ab = relation(a, b);
  const ba = relation(b, a);
  if (a === b || (ab === "friend" && ba === "friend")) return 5;
  if ((ab === "friend" && ba === "neutral") || (ab === "neutral" && ba === "friend")) return 4;
  if (ab === "neutral" && ba === "neutral") return 3;
  if ((ab === "friend" && ba === "enemy") || (ab === "enemy" && ba === "friend")) return 1;
  if ((ab === "neutral" && ba === "enemy") || (ab === "enemy" && ba === "neutral")) return 0.5;
  return 0;
}

function bhakootScore(aIndex: number, bIndex: number): number {
  const distance = ((bIndex - aIndex + 12) % 12) + 1;
  const reverse = ((aIndex - bIndex + 12) % 12) + 1;
  const pair = [distance, reverse].sort((x, y) => x - y).join("-");
  return pair === "2-12" || pair === "5-9" || pair === "6-8" ? 0 : 7;
}

function bandFor(total: number): MatchingResult["band"] {
  if (total < 18) return "poor";
  if (total < 25) return "average";
  if (total < 33) return "good";
  return "excellent";
}

export type MatchingGender = "male" | "female";

export function calculateMatching(
  native: ChartResult,
  partner: ChartResult,
  genders?: { native?: MatchingGender | undefined; partner?: MatchingGender | undefined },
): MatchingResult {
  const a = moon(native);
  const b = moon(partner);
  const varnaA = VARNA_BY_RASHI[a.rashi];
  const varnaB = VARNA_BY_RASHI[b.rashi];
  const nativeIsBride = genders?.native === "female" && genders.partner === "male";
  const boyVarna = nativeIsBride ? varnaB : varnaA;
  const girlVarna = nativeIsBride ? varnaA : varnaB;
  const varna = VARNA_RANK[boyVarna] >= VARNA_RANK[girlVarna] ? 1 : 0;
  const vashya = vashyaScore(VASHYA_BY_RASHI[a.rashi], VASHYA_BY_RASHI[b.rashi]);
  const tara = taraScore(a.nakshatra === b.nakshatra ? NAKSHATRAS.indexOf(a.nakshatra) : NAKSHATRAS.indexOf(b.nakshatra), NAKSHATRAS.indexOf(a.nakshatra))
    + taraScore(NAKSHATRAS.indexOf(a.nakshatra), NAKSHATRAS.indexOf(b.nakshatra));
  const yoni = yoniScore(YONI_BY_NAKSHATRA[a.nakshatra], YONI_BY_NAKSHATRA[b.nakshatra]);
  const maitri = maitriScore(RASHI_LORDS[a.rashi], RASHI_LORDS[b.rashi]);
  const gana = ganaScore(GANA_BY_NAKSHATRA[a.nakshatra], GANA_BY_NAKSHATRA[b.nakshatra]);
  const bhakoot = bhakootScore(a.rashi_index, b.rashi_index);
  const nadi = NADI_BY_NAKSHATRA[a.nakshatra] === NADI_BY_NAKSHATRA[b.nakshatra] ? 0 : 8;
  const kootas: KootaScore[] = [
    {
      name: "Varna",
      score: varna,
      max: 1,
      detail: nativeIsBride ? `${varnaB} groom / ${varnaA} bride` : `${varnaA} groom / ${varnaB} bride`,
    },
    { name: "Vashya", score: vashya, max: 2, detail: `${VASHYA_BY_RASHI[a.rashi]} / ${VASHYA_BY_RASHI[b.rashi]}` },
    { name: "Tara", score: tara, max: 3, detail: `${a.nakshatra} / ${b.nakshatra}` },
    { name: "Yoni", score: yoni, max: 4, detail: `${YONI_BY_NAKSHATRA[a.nakshatra]} / ${YONI_BY_NAKSHATRA[b.nakshatra]}` },
    { name: "Graha Maitri", score: maitri, max: 5, detail: `${RASHI_LORDS[a.rashi]} / ${RASHI_LORDS[b.rashi]}` },
    { name: "Gana", score: gana, max: 6, detail: `${GANA_BY_NAKSHATRA[a.nakshatra]} / ${GANA_BY_NAKSHATRA[b.nakshatra]}` },
    { name: "Bhakoot", score: bhakoot, max: 7, detail: `${a.rashi} / ${b.rashi}` },
    { name: "Nadi", score: nadi, max: 8, detail: `${NADI_BY_NAKSHATRA[a.nakshatra]} / ${NADI_BY_NAKSHATRA[b.nakshatra]}` },
  ];
  const total = kootas.reduce((sum, item) => sum + item.score, 0);
  const nativeMangal = calculateMangalDosha(native);
  const partnerMangal = calculateMangalDosha(partner);
  const nativeAfflicted = nativeMangal.status === "present";
  const partnerAfflicted = partnerMangal.status === "present";

  return {
    rule_id: "ashtakoot",
    version: "1",
    total,
    max: 36,
    band: bandFor(total),
    kootas,
    mangal: {
      native: nativeMangal.status,
      partner: partnerMangal.status,
      compatible: nativeAfflicted === partnerAfflicted || (!nativeAfflicted && !partnerAfflicted),
    },
  };
}
