export const VARA_MEANINGS: Record<string, { planet: string; english: string; theme: string }> = {
  Ravivara: { planet: "Surya", english: "Sun", theme: "vitality, authority, and clarity of purpose" },
  Somavara: { planet: "Chandra", english: "Moon", theme: "emotion, receptivity, and domestic calm" },
  Mangalavara: { planet: "Mangala", english: "Mars", theme: "courage, effort, and decisive action" },
  Budhavara: { planet: "Budha", english: "Mercury", theme: "learning, communication, and commerce" },
  Guruvara: { planet: "Guru", english: "Jupiter", theme: "wisdom, teaching, and auspicious growth" },
  Shukravara: { planet: "Shukra", english: "Venus", theme: "relationship, beauty, and enjoyment" },
  Shanivara: { planet: "Shani", english: "Saturn", theme: "discipline, endurance, and service" },
};

export type TithiProfile = {
  number: number;
  name: string;
  paksha: "shukla" | "krishna";
  theme: string;
};

// Engine numbering: 1-14 waxing Pratipada..Chaturdashi, 15 Purnima,
// 16-29 waning Pratipada..Chaturdashi, 30 Amavasya. Names follow the
// engine spellings (Dvitiya, Dvadashi); common variants are handled on lookup.
const BASE_TITHI_NAMES = [
  "Pratipada",
  "Dvitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dvadashi",
  "Trayodashi",
  "Chaturdashi",
] as const;

const WAXING_THEMES = [
  "beginnings and fresh initiative",
  "steady growth and cooperation",
  "courage and purposeful effort",
  "removal of obstacles and laying foundations",
  "learning, creativity, and good counsel",
  "service, competition, and overcoming resistance",
  "movement, nourishment, and exchange",
  "intensity, discipline, and focused effort",
  "devotion, ethical resolve, and standing by what matters",
  "accomplishment and taking responsibility",
  "restraint, devotion, and inner discipline",
  "generosity and completing duties",
  "auspicious effort and refinement",
  "purification and release of what is finished",
];

const WANING_THEMES = [
  "a quieter start, wrapping up loose ends before beginning again",
  "cooperation, patience, and steady follow-through",
  "effort with restraint, choosing battles carefully",
  "clearing obstacles gently rather than forcing progress",
  "reflection, learning from recent experience, and good counsel",
  "patient service and working through resistance",
  "exchange and nourishment, with attention to balance",
  "focused effort, discipline, and finishing what is demanding",
  "devotion and ethical resolve while letting go of excess",
  "winding down commitments and taking responsibility calmly",
  "restraint, fasting-like discipline, and inner steadiness",
  "generosity without overextension",
  "refinement, forgiveness, and release",
  "purification, rest, and letting go before the new cycle",
];

export const TITHI_PROFILES: readonly TithiProfile[] = [
  ...BASE_TITHI_NAMES.map((name, index) => ({
    number: index + 1,
    name,
    paksha: "shukla" as const,
    theme: WAXING_THEMES[index] ?? "steady effort",
  })),
  {
    number: 15,
    name: "Purnima",
    paksha: "shukla",
    theme: "fulfilment and culmination, when things begun earlier come fully into view",
  },
  ...BASE_TITHI_NAMES.map((name, index) => ({
    number: index + 16,
    name,
    paksha: "krishna" as const,
    theme: WANING_THEMES[index] ?? "steady effort",
  })),
  {
    number: 30,
    name: "Amavasya",
    paksha: "krishna",
    theme: "quiet withdrawal and renewal, a traditional time for reflection, remembrance, and fresh intentions rather than outward push",
  },
];

export function tithiProfile(number: number): TithiProfile | null {
  return TITHI_PROFILES.find((item) => item.number === number) ?? null;
}

export function tithiTheme(number: number): string {
  return tithiProfile(number)?.theme ?? "a mixed day of steady effort";
}

const TITHI_NAME_ALIASES: Record<string, string> = {
  Dwitiya: "Dvitiya",
  Dwadashi: "Dvadashi",
};

export function tithiByName(name: string): TithiProfile | null {
  const canonical = TITHI_NAME_ALIASES[name] ?? name;
  return TITHI_PROFILES.find((item) => item.name === canonical) ?? null;
}

export function pakshaLabel(paksha: "shukla" | "krishna"): string {
  return paksha === "shukla" ? "waxing (Shukla)" : "waning (Krishna)";
}

export type PanchangaYogaProfile = {
  name: string;
  tone: "supportive" | "challenging";
  theme: string;
};

// The 27 traditional day patterns (nitya yoga). Nine are traditionally
// treated as more challenging starts; the rest as supportive.
export const NITYA_YOGA_PROFILES: readonly PanchangaYogaProfile[] = [
  { name: "Vishkumbha", tone: "challenging", theme: "obstacles and resistance at the outset; patience helps" },
  { name: "Priti", tone: "supportive", theme: "affection, cooperation, and goodwill" },
  { name: "Ayushman", tone: "supportive", theme: "longevity, stability, and sound beginnings" },
  { name: "Saubhagya", tone: "supportive", theme: "good fortune, harmony, and favourable results" },
  { name: "Shobhana", tone: "supportive", theme: "brightness, clarity, and auspicious effort" },
  { name: "Atiganda", tone: "challenging", theme: "excess and overreach; moderation is advised" },
  { name: "Sukarma", tone: "supportive", theme: "good action and productive effort" },
  { name: "Dhriti", tone: "supportive", theme: "steadiness, patience, and resolve" },
  { name: "Shula", tone: "challenging", theme: "sharpness and friction; avoid needless confrontation" },
  { name: "Ganda", tone: "challenging", theme: "knots and delays; take things step by step" },
  { name: "Vriddhi", tone: "supportive", theme: "growth and increase through steady effort" },
  { name: "Dhruva", tone: "supportive", theme: "permanence and lasting results" },
  { name: "Vyaghata", tone: "challenging", theme: "clashes and setbacks; double-check plans" },
  { name: "Harshana", tone: "supportive", theme: "joy, pleasure, and ease" },
  { name: "Vajra", tone: "challenging", theme: "hardness and thorns in the path; proceed carefully" },
  { name: "Siddhi", tone: "supportive", theme: "accomplishment and successful completion" },
  { name: "Vyatipata", tone: "challenging", theme: "imbalance and disturbance; keep routines steady" },
  { name: "Variyana", tone: "supportive", theme: "effort rewarded, with room for enjoyment" },
  { name: "Parigha", tone: "challenging", theme: "barriers and blocked paths; allow extra time" },
  { name: "Shiva", tone: "supportive", theme: "auspicious calm and benevolence" },
  { name: "Siddha", tone: "supportive", theme: "success and mastery of the task at hand" },
  { name: "Sadhya", tone: "supportive", theme: "goals achieved through persistence" },
  { name: "Shubha", tone: "supportive", theme: "auspiciousness and favourable conditions" },
  { name: "Shukla", tone: "supportive", theme: "clarity and bright, constructive effort" },
  { name: "Brahma", tone: "supportive", theme: "creation, planning, and new undertakings" },
  { name: "Indra", tone: "supportive", theme: "authority, recognition, and strong results" },
  { name: "Vaidhriti", tone: "challenging", theme: "separation and strain; patience and care in dealings" },
];

export const CHALLENGING_NITYA_YOGAS: readonly string[] = NITYA_YOGA_PROFILES.filter(
  (item) => item.tone === "challenging",
).map((item) => item.name);

export function nityaYogaProfile(name: string): PanchangaYogaProfile | null {
  return NITYA_YOGA_PROFILES.find((item) => item.name === name) ?? null;
}

export function panchangaYogaMeaning(name: string): string {
  const profile = nityaYogaProfile(name);
  if (!profile) {
    return `${name} is one of the 27 traditional day patterns; its quality colours the day's undertakings and is traditionally weighed alongside the lunar day and birth star.`;
  }
  return profile.tone === "challenging"
    ? `${name}, traditionally a more challenging start, linked with ${profile.theme}.`
    : `${name}, traditionally a supportive pattern, linked with ${profile.theme}.`;
}

export type KaranaProfile = {
  name: string;
  kind: "movable" | "fixed";
  tone: "supportive" | "challenging";
  theme: string;
};

// The 11 half-lunar-day periods (karana): seven movable, four fixed.
export const KARANA_PROFILES: readonly KaranaProfile[] = [
  { name: "Bava", kind: "movable", tone: "supportive", theme: "practical effort and ordinary progress" },
  { name: "Balava", kind: "movable", tone: "supportive", theme: "strength, energy, and getting things done" },
  { name: "Kaulava", kind: "movable", tone: "supportive", theme: "friendship, cooperation, and smooth dealings" },
  { name: "Taitila", kind: "movable", tone: "supportive", theme: "steadiness and reliable results" },
  { name: "Gara", kind: "movable", tone: "supportive", theme: "beginnings, enterprise, and fresh effort" },
  { name: "Vanija", kind: "movable", tone: "supportive", theme: "trade, exchange, and commerce" },
  { name: "Vishti", kind: "movable", tone: "challenging", theme: "friction and an inauspicious stretch; patience is advised" },
  { name: "Kimstughna", kind: "fixed", tone: "supportive", theme: "a steady, workable period for routine tasks" },
  { name: "Shakuni", kind: "fixed", tone: "challenging", theme: "a traditionally difficult finishing period; wrap up carefully" },
  { name: "Chatushpada", kind: "fixed", tone: "supportive", theme: "a favourable, stable period for lasting work" },
  { name: "Naga", kind: "fixed", tone: "challenging", theme: "a traditionally difficult period; avoid starting strained matters" },
];

export function karanaProfile(name: string): KaranaProfile | null {
  return KARANA_PROFILES.find((item) => item.name === name) ?? null;
}

export function karanaMeaning(name: string): string {
  const profile = karanaProfile(name);
  if (!profile) {
    return `${name} is one of the 11 karanas, the half-day periods traditionally weighed with the lunar day and birth star.`;
  }
  const kindLabel = profile.kind === "fixed" ? "fixed" : "movable";
  const toneLabel = profile.tone === "challenging" ? "traditionally more challenging" : "traditionally supportive";
  return `${name}, a ${kindLabel} karana that is ${toneLabel}, linked with ${profile.theme}.`;
}
