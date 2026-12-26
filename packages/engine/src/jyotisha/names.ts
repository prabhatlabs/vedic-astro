import type { BabyNameSyllable, Nakshatra } from "@vedic-astro/shared";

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

export function babyNameSyllable(nakshatra: Nakshatra, pada: number): BabyNameSyllable {
  const syllables = PADA_SYLLABLES[nakshatra];
  const syllable = syllables[pada - 1];
  if (!syllable) {
    throw new Error(`Invalid pada ${pada} for ${nakshatra}`);
  }
  return {
    nakshatra,
    pada,
    syllable,
    all_pada_syllables: syllables,
  };
}
