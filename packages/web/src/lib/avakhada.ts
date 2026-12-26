import type { ChartResult, ClassicalGraha, Nakshatra, Rashi } from "@vedic-astro/shared";
import { RASHI_LORDS } from "./labels.ts";

export type Varna = "Brahmin" | "Kshatriya" | "Vaishya" | "Shudra";
export type Vashya = "Chatushpada" | "Manava" | "Jalachara" | "Vanachara" | "Keeta";
export type Gana = "Deva" | "Manushya" | "Rakshasa";
export type Nadi = "Adi" | "Madhya" | "Antya";
export type Tatva = "Fire" | "Earth" | "Air" | "Water";
export type Yoni =
  | "Horse"
  | "Elephant"
  | "Sheep"
  | "Serpent"
  | "Dog"
  | "Cat"
  | "Rat"
  | "Cow"
  | "Buffalo"
  | "Tiger"
  | "Deer"
  | "Monkey"
  | "Mongoose"
  | "Lion";

export type AvakhadaDetails = {
  varna: Varna;
  vashya: Vashya;
  yoni: Yoni;
  gana: Gana;
  nadi: Nadi;
  sign: Rashi;
  sign_lord: ClassicalGraha;
  charan: number;
  tatva: Tatva;
  name_syllable: string;
};

const VARNA_BY_RASHI: Record<Rashi, Varna> = {
  Karka: "Brahmin",
  Vrishchika: "Brahmin",
  Meena: "Brahmin",
  Mesha: "Kshatriya",
  Simha: "Kshatriya",
  Dhanu: "Kshatriya",
  Vrishabha: "Vaishya",
  Kanya: "Vaishya",
  Makara: "Vaishya",
  Mithuna: "Shudra",
  Tula: "Shudra",
  Kumbha: "Shudra",
};

const VASHYA_BY_RASHI: Record<Rashi, Vashya> = {
  Mesha: "Chatushpada",
  Vrishabha: "Chatushpada",
  Mithuna: "Manava",
  Karka: "Jalachara",
  Simha: "Vanachara",
  Kanya: "Manava",
  Tula: "Manava",
  Vrishchika: "Keeta",
  Dhanu: "Manava",
  Makara: "Jalachara",
  Kumbha: "Manava",
  Meena: "Jalachara",
};

const TATVA_BY_RASHI: Record<Rashi, Tatva> = {
  Mesha: "Fire",
  Simha: "Fire",
  Dhanu: "Fire",
  Vrishabha: "Earth",
  Kanya: "Earth",
  Makara: "Earth",
  Mithuna: "Air",
  Tula: "Air",
  Kumbha: "Air",
  Karka: "Water",
  Vrishchika: "Water",
  Meena: "Water",
};

const YONI_BY_NAKSHATRA: Record<Nakshatra, Yoni> = {
  Ashwini: "Horse",
  Bharani: "Elephant",
  Krittika: "Sheep",
  Rohini: "Serpent",
  Mrigashira: "Serpent",
  Ardra: "Dog",
  Punarvasu: "Cat",
  Pushya: "Sheep",
  Ashlesha: "Cat",
  Magha: "Rat",
  "Purva Phalguni": "Rat",
  "Uttara Phalguni": "Cow",
  Hasta: "Buffalo",
  Chitra: "Tiger",
  Swati: "Buffalo",
  Vishakha: "Tiger",
  Anuradha: "Deer",
  Jyeshtha: "Deer",
  Mula: "Dog",
  "Purva Ashadha": "Monkey",
  "Uttara Ashadha": "Mongoose",
  Shravana: "Monkey",
  Dhanishta: "Lion",
  Shatabhisha: "Horse",
  "Purva Bhadrapada": "Lion",
  "Uttara Bhadrapada": "Cow",
  Revati: "Elephant",
};

const GANA_BY_NAKSHATRA: Record<Nakshatra, Gana> = {
  Ashwini: "Deva",
  Mrigashira: "Deva",
  Punarvasu: "Deva",
  Pushya: "Deva",
  Hasta: "Deva",
  Swati: "Deva",
  Anuradha: "Deva",
  Shravana: "Deva",
  Revati: "Deva",
  Bharani: "Manushya",
  Rohini: "Manushya",
  Ardra: "Manushya",
  "Purva Phalguni": "Manushya",
  "Uttara Phalguni": "Manushya",
  "Purva Ashadha": "Manushya",
  "Uttara Ashadha": "Manushya",
  "Purva Bhadrapada": "Manushya",
  "Uttara Bhadrapada": "Manushya",
  Krittika: "Rakshasa",
  Ashlesha: "Rakshasa",
  Magha: "Rakshasa",
  Chitra: "Rakshasa",
  Vishakha: "Rakshasa",
  Jyeshtha: "Rakshasa",
  Mula: "Rakshasa",
  Dhanishta: "Rakshasa",
  Shatabhisha: "Rakshasa",
};

const NADI_BY_NAKSHATRA: Record<Nakshatra, Nadi> = {
  Ashwini: "Adi",
  Ardra: "Adi",
  Punarvasu: "Adi",
  "Uttara Phalguni": "Adi",
  Hasta: "Adi",
  Jyeshtha: "Adi",
  Mula: "Adi",
  Shatabhisha: "Adi",
  "Purva Bhadrapada": "Adi",
  Bharani: "Madhya",
  Mrigashira: "Madhya",
  Pushya: "Madhya",
  "Purva Phalguni": "Madhya",
  Chitra: "Madhya",
  Anuradha: "Madhya",
  "Purva Ashadha": "Madhya",
  Dhanishta: "Madhya",
  "Uttara Bhadrapada": "Madhya",
  Krittika: "Antya",
  Rohini: "Antya",
  Ashlesha: "Antya",
  Magha: "Antya",
  Swati: "Antya",
  Vishakha: "Antya",
  "Uttara Ashadha": "Antya",
  Shravana: "Antya",
  Revati: "Antya",
};

const PADA_SYLLABLES: Record<Nakshatra, [string, string, string, string]> = {
  Ashwini: ["Chu", "Che", "Cho", "La"],
  Bharani: ["Li", "Lu", "Le", "Lo"],
  Krittika: ["A", "I", "U", "E"],
  Rohini: ["O", "Va", "Vi", "Vu"],
  Mrigashira: ["Ve", "Vo", "Ka", "Ki"],
  Ardra: ["Ku", "Gha", "Ing", "Chha"],
  Punarvasu: ["Ke", "Ko", "Ha", "Hi"],
  Pushya: ["Hu", "He", "Ho", "Da"],
  Ashlesha: ["Di", "Du", "De", "Do"],
  Magha: ["Ma", "Mi", "Mu", "Me"],
  "Purva Phalguni": ["Mo", "Ta", "Ti", "Tu"],
  "Uttara Phalguni": ["Te", "To", "Pa", "Pi"],
  Hasta: ["Pu", "Sha", "Na", "Tha"],
  Chitra: ["Pe", "Po", "Ra", "Ri"],
  Swati: ["Ru", "Re", "Ro", "Ta"],
  Vishakha: ["Ti", "Tu", "Te", "To"],
  Anuradha: ["Na", "Ni", "Nu", "Ne"],
  Jyeshtha: ["No", "Ya", "Yi", "Yu"],
  Mula: ["Ye", "Yo", "Bha", "Bhi"],
  "Purva Ashadha": ["Bhu", "Dha", "Pha", "Dha"],
  "Uttara Ashadha": ["Bhe", "Bho", "Ja", "Ji"],
  Shravana: ["Ju", "Je", "Jo", "Gha"],
  Dhanishta: ["Ga", "Gi", "Gu", "Ge"],
  Shatabhisha: ["Go", "Sa", "Si", "Su"],
  "Purva Bhadrapada": ["Se", "So", "Da", "Di"],
  "Uttara Bhadrapada": ["Du", "Tha", "Jha", "Da"],
  Revati: ["De", "Do", "Cha", "Chi"],
};

export function padaSyllable(nakshatra: Nakshatra, pada: number): string {
  const syllables = PADA_SYLLABLES[nakshatra];
  const syllable = syllables[pada - 1];
  if (!syllable) {
    throw new Error(`Invalid pada ${pada} for ${nakshatra}`);
  }
  return syllable;
}

export function moonFromChart(chart: ChartResult) {
  const moon = chart.grahas.find((graha) => graha.graha === "Chandra");
  if (!moon) {
    throw new Error("Chart is missing Chandra");
  }
  return moon;
}

export function buildAvakhada(chart: ChartResult): AvakhadaDetails {
  const moon = moonFromChart(chart);
  return {
    varna: VARNA_BY_RASHI[moon.rashi],
    vashya: VASHYA_BY_RASHI[moon.rashi],
    yoni: YONI_BY_NAKSHATRA[moon.nakshatra],
    gana: GANA_BY_NAKSHATRA[moon.nakshatra],
    nadi: NADI_BY_NAKSHATRA[moon.nakshatra],
    sign: moon.rashi,
    sign_lord: RASHI_LORDS[moon.rashi],
    charan: moon.pada,
    tatva: TATVA_BY_RASHI[moon.rashi],
    name_syllable: padaSyllable(moon.nakshatra, moon.pada),
  };
}

export type NamaAksharaMatch = "matches" | "does_not_match" | "could_not_compare";

function latinLetters(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^A-Za-z]/g, "");
}

export function matchNamaAkshara(fullName: string, syllable: string): NamaAksharaMatch {
  const firstWord = latinLetters(fullName.trim().split(/\s+/)[0] ?? "");
  const birthSyllable = latinLetters(syllable);
  if (!firstWord || !birthSyllable) return "could_not_compare";
  return firstWord.toLowerCase().startsWith(birthSyllable.toLowerCase()) ? "matches" : "does_not_match";
}

export function namaAksharaLabel(match: NamaAksharaMatch): string {
  if (match === "matches") return "Matches birth syllable";
  if (match === "does_not_match") return "Does not match birth syllable";
  return "Could not compare";
}
