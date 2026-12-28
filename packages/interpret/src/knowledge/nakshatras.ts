import type { Nakshatra } from "@vedic-astro/shared";

export type NakshatraProfile = {
  nakshatra: Nakshatra;
  lord: string;
  deity: string;
  symbol: string;
  traits: string;
};

export const NAKSHATRA_PROFILES: Record<Nakshatra, NakshatraProfile> = {
  Ashwini: {
    nakshatra: "Ashwini",
    lord: "Ketu",
    deity: "Ashwini Kumaras",
    symbol: "horse's head",
    traits: "swift, healing, pioneering, and youthful; quick to begin and quick to move on",
  },
  Bharani: {
    nakshatra: "Bharani",
    lord: "Shukra",
    deity: "Yama",
    symbol: "yoni",
    traits: "intense, creative, and endurance-bearing; strong desires and a capacity to carry responsibility",
  },
  Krittika: {
    nakshatra: "Krittika",
    lord: "Surya",
    deity: "Agni",
    symbol: "razor or flame",
    traits: "sharp, purifying, critical, and courageous; disciplined ambition with cutting clarity",
  },
  Rohini: {
    nakshatra: "Rohini",
    lord: "Chandra",
    deity: "Brahma",
    symbol: "ox cart",
    traits: "charming, creative, sensual, and growth-oriented; fertility, beauty, and material creation",
  },
  Mrigashira: {
    nakshatra: "Mrigashira",
    lord: "Mangala",
    deity: "Soma",
    symbol: "deer's head",
    traits: "searching, curious, gentle, and perceptive; a lifelong seeking for what lies beyond",
  },
  Ardra: {
    nakshatra: "Ardra",
    lord: "Rahu",
    deity: "Rudra",
    symbol: "teardrop",
    traits: "stormy, intense, and transformative; sharp insight that emerges through upheaval and research",
  },
  Punarvasu: {
    nakshatra: "Punarvasu",
    lord: "Guru",
    deity: "Aditi",
    symbol: "quiver of arrows",
    traits: "renewing, optimistic, expansive, and protective; themes of return, restoration, and generosity",
  },
  Pushya: {
    nakshatra: "Pushya",
    lord: "Shani",
    deity: "Brihaspati",
    symbol: "cow's udder",
    traits: "nurturing, disciplined, reliable, and nourishing; support, duty, and steady care",
  },
  Ashlesha: {
    nakshatra: "Ashlesha",
    lord: "Budha",
    deity: "Nagas",
    symbol: "coiled serpent",
    traits: "penetrating, strategic, intuitive, and guarded; deep insight with strong attachment",
  },
  Magha: {
    nakshatra: "Magha",
    lord: "Ketu",
    deity: "Pitris",
    symbol: "throne",
    traits: "regal, ancestral, proud, and honour-bound; leadership, lineage, and respect for tradition",
  },
  "Purva Phalguni": {
    nakshatra: "Purva Phalguni",
    lord: "Shukra",
    deity: "Bhaga",
    symbol: "front legs of a bed",
    traits: "creative, pleasure-loving, charming, and generous; art, relaxation, and social warmth",
  },
  "Uttara Phalguni": {
    nakshatra: "Uttara Phalguni",
    lord: "Surya",
    deity: "Aryaman",
    symbol: "back legs of a bed",
    traits: "kind, reliable, contractual, and socially skilled; friendship, service, and fair exchange",
  },
  Hasta: {
    nakshatra: "Hasta",
    lord: "Chandra",
    deity: "Savitar",
    symbol: "hand",
    traits: "skillful, witty, practical, and dexterous; craftsmanship, cleverness, and careful design",
  },
  Chitra: {
    nakshatra: "Chitra",
    lord: "Mangala",
    deity: "Tvashtar",
    symbol: "bright jewel",
    traits: "artistic, brilliant, structured, and charismatic; design, craft, and visual brilliance",
  },
  Swati: {
    nakshatra: "Swati",
    lord: "Rahu",
    deity: "Vayu",
    symbol: "young sprout swaying in wind",
    traits: "independent, flexible, diplomatic, and mobile; trade, balance, and self-directed movement",
  },
  Vishakha: {
    nakshatra: "Vishakha",
    lord: "Guru",
    deity: "Indra-Agni",
    symbol: "triumphal arch",
    traits: "goal-driven, ambitious, focused, and determined; achievement through perseverance",
  },
  Anuradha: {
    nakshatra: "Anuradha",
    lord: "Shani",
    deity: "Mitra",
    symbol: "lotus",
    traits: "devoted, cooperative, deep, and enduring; friendship, loyalty, and shared purpose",
  },
  Jyeshtha: {
    nakshatra: "Jyeshtha",
    lord: "Budha",
    deity: "Indra",
    symbol: "talisman or earring",
    traits: "senior, protective, intense, and responsible; authority carried with inner strength",
  },
  Mula: {
    nakshatra: "Mula",
    lord: "Ketu",
    deity: "Nirriti",
    symbol: "bunch of roots",
    traits: "root-seeking, investigative, and transformative; uprooting what is false and researching deeply",
  },
  "Purva Ashadha": {
    nakshatra: "Purva Ashadha",
    lord: "Shukra",
    deity: "Apas",
    symbol: "winnowing fan",
    traits: "invincible, persuasive, optimistic, and cleansing; debate, purification, and conviction",
  },
  "Uttara Ashadha": {
    nakshatra: "Uttara Ashadha",
    lord: "Surya",
    deity: "Vishvadevas",
    symbol: "elephant tusk",
    traits: "enduring, principled, victorious, and steady; long-term integrity and leadership",
  },
  Shravana: {
    nakshatra: "Shravana",
    lord: "Chandra",
    deity: "Vishnu",
    symbol: "ear",
    traits: "listening, learning, devotional, and connective; communication, counsel, and fame",
  },
  Dhanishta: {
    nakshatra: "Dhanishta",
    lord: "Mangala",
    deity: "Vasus",
    symbol: "drum",
    traits: "musical, prosperous, rhythmic, and ambitious; group resources and sense of timing",
  },
  Shatabhisha: {
    nakshatra: "Shatabhisha",
    lord: "Rahu",
    deity: "Varuna",
    symbol: "empty circle",
    traits: "healing, secretive, scientific, and unconventional; mystery, research, and mastery",
  },
  "Purva Bhadrapada": {
    nakshatra: "Purva Bhadrapada",
    lord: "Guru",
    deity: "Aja Ekapada",
    symbol: "front of a funeral cot",
    traits: "intense, idealistic, transformative, and paradoxical; fiery aspiration and spiritual drive",
  },
  "Uttara Bhadrapada": {
    nakshatra: "Uttara Bhadrapada",
    lord: "Shani",
    deity: "Ahirbudhnya",
    symbol: "back of a funeral cot",
    traits: "deep, patient, wise, and compassionate; stability, endurance, and serpent-like depth",
  },
  Revati: {
    nakshatra: "Revati",
    lord: "Budha",
    deity: "Pushan",
    symbol: "fish or drum",
    traits: "nurturing, guiding, creative, and gentle; safe passage, completion, and care for the journey",
  },
};

export function nakshatraProfile(nakshatra: Nakshatra): NakshatraProfile {
  return NAKSHATRA_PROFILES[nakshatra];
}
