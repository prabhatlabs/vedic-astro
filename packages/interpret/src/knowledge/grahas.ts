import type { Graha } from "@vedic-astro/shared";

export type GemstoneInfo = {
  name: string;
  english: string;
  how_to_wear: string;
  mantra: string;
  note: string;
};

export type GrahaProfile = {
  graha: Graha;
  sanskrit: string;
  english: string;
  nature: "benefic" | "malefic" | "chaya";
  isNaturalBenefic: boolean;
  karaka: string;
  keywords: string[];
  gifts: string[];
  challenges: string[];
  expression: string;
  gemstone: GemstoneInfo;
};

export const GRAHA_PROFILES: Record<Graha, GrahaProfile> = {
  Surya: {
    graha: "Surya",
    sanskrit: "Surya",
    english: "Sun",
    nature: "malefic",
    isNaturalBenefic: false,
    karaka: "soul, vitality, authority, and the father",
    keywords: ["vitality", "authority", "confidence", "leadership"],
    gifts: ["vitality, confidence, and clear authority", "leadership and a strong sense of purpose"],
    challenges: ["ego friction and pride", "overexertion or rigid thinking"],
    expression: "acts directly, visibly, and with a desire for recognition",
    gemstone: {
      name: "Ruby",
      english: "Manik",
      how_to_wear: "Set in gold or copper and worn on the ring finger on a Sunday morning after cleansing.",
      mantra: "Om hram hrim hraum sah suryaya namah",
      note: "Ruby is the widely listed stone for the Sun; wearing customs such as metal and finger vary between traditions.",
    },
  },
  Chandra: {
    graha: "Chandra",
    sanskrit: "Chandra",
    english: "Moon",
    nature: "benefic",
    isNaturalBenefic: true,
    karaka: "mind, emotions, nurture, and the mother",
    keywords: ["emotion", "mind", "care", "adaptability"],
    gifts: ["emotional sensitivity, care, and adaptability", "imagination and popular appeal"],
    challenges: ["mood swings and dependence on reassurance", "over-sensitivity to atmosphere"],
    expression: "responds through feeling, memory, and atmosphere",
    gemstone: {
      name: "Pearl",
      english: "Moti",
      how_to_wear: "Set in silver and worn on the little finger on a Monday evening.",
      mantra: "Om shram shrim shraum sah chandraya namah",
      note: "Pearl is the widely listed stone for the Moon; some traditions also suggest moonstone as a gentler substitute.",
    },
  },
  Mangala: {
    graha: "Mangala",
    sanskrit: "Mangala",
    english: "Mars",
    nature: "malefic",
    isNaturalBenefic: false,
    karaka: "energy, courage, competition, and property",
    keywords: ["courage", "energy", "property", "assertion"],
    gifts: ["drive, decisiveness, and physical courage", "the ability to defend and build"],
    challenges: ["impatience, conflict, and burnout", "hasty reactions"],
    expression: "pushes forward through action, assertion, and competition",
    gemstone: {
      name: "Red Coral",
      english: "Moonga",
      how_to_wear: "Set in gold or copper and worn on the ring finger on a Tuesday morning.",
      mantra: "Om kram krim kraum sah bhaumaya namah",
      note: "Red Coral is the widely listed stone for Mars; traditions differ on metal, finger, and timing.",
    },
  },
  Budha: {
    graha: "Budha",
    sanskrit: "Budha",
    english: "Mercury",
    nature: "benefic",
    isNaturalBenefic: true,
    karaka: "intellect, speech, commerce, and learning",
    keywords: ["intellect", "communication", "commerce", "learning"],
    gifts: ["analytical skill, communication, and adaptability", "quick learning and negotiation"],
    challenges: ["overthinking, restlessness, and scattered focus", "nervous strain"],
    expression: "processes through analysis, language, and exchange",
    gemstone: {
      name: "Emerald",
      english: "Panna",
      how_to_wear: "Set in gold or silver and worn on the little finger on a Wednesday morning.",
      mantra: "Om bram brim braum sah budhaya namah",
      note: "Emerald is the widely listed stone for Mercury.",
    },
  },
  Guru: {
    graha: "Guru",
    sanskrit: "Guru",
    english: "Jupiter",
    nature: "benefic",
    isNaturalBenefic: true,
    karaka: "wisdom, faith, teachers, and growth",
    keywords: ["wisdom", "growth", "teaching", "fortune"],
    gifts: ["optimism, teaching ability, and ethical perspective", "generosity and protective counsel"],
    challenges: ["overconfidence, excess, or rigidity in belief", "over-promising"],
    expression: "expands through learning, counsel, and generosity",
    gemstone: {
      name: "Yellow Sapphire",
      english: "Pukhraj",
      how_to_wear: "Set in gold and worn on the index finger on a Thursday morning.",
      mantra: "Om gram grim graum sah gurave namah",
      note: "Yellow Sapphire is the widely listed stone for Jupiter.",
    },
  },
  Shukra: {
    graha: "Shukra",
    sanskrit: "Shukra",
    english: "Venus",
    nature: "benefic",
    isNaturalBenefic: true,
    karaka: "love, pleasure, art, beauty, and relationships",
    keywords: ["love", "beauty", "art", "harmony"],
    gifts: ["charm, aesthetic sense, and diplomatic relating", "comfort and creative enjoyment"],
    challenges: ["indulgence, avoidance of conflict, or over-attachment", "pleasure-seeking"],
    expression: "seeks harmony through beauty, affection, and comfort",
    gemstone: {
      name: "Diamond",
      english: "Heera",
      how_to_wear: "Set in silver or platinum and worn on the middle or ring finger on a Friday morning.",
      mantra: "Om dram drim draum sah shukraya namah",
      note: "Diamond is the widely listed stone for Venus; traditions vary on metal and finger.",
    },
  },
  Shani: {
    graha: "Shani",
    sanskrit: "Shani",
    english: "Saturn",
    nature: "malefic",
    isNaturalBenefic: false,
    karaka: "discipline, time, responsibility, and endurance",
    keywords: ["discipline", "time", "duty", "endurance"],
    gifts: ["structure, patience, and sustained effort", "resilience and practical authority"],
    challenges: ["delay, self-doubt, and excessive control", "fear of scarcity"],
    expression: "works slowly, tests through responsibility, and rewards consistency",
    gemstone: {
      name: "Blue Sapphire",
      english: "Neelam",
      how_to_wear: "Set in gold or iron and worn on the middle finger on a Saturday evening, traditionally after a trial period.",
      mantra: "Om pram prim praum sah shanaishcharaya namah",
      note: "Blue Sapphire is widely listed for Saturn, but many traditions treat it cautiously and suggest a trial period or a gentler substitute first; customs vary.",
    },
  },
  Rahu: {
    graha: "Rahu",
    sanskrit: "Rahu",
    english: "Rahu",
    nature: "chaya",
    isNaturalBenefic: false,
    karaka: "ambition, foreign themes, technology, and unconventional desire",
    keywords: ["ambition", "foreign", "technology", "novelty"],
    gifts: ["ambition, adaptability, and unconventional insight", "the drive to cross boundaries"],
    challenges: ["anxiety, obsession, and overreach", "confusion about enough"],
    expression: "magnifies through desire, novelty, and boundary-crossing",
    gemstone: {
      name: "Hessonite",
      english: "Gomed",
      how_to_wear: "Set in silver and worn on the middle finger on a Saturday evening.",
      mantra: "Om bhram bhrum bhraum sah rahave namah",
      note: "Hessonite (Gomed) is the commonly listed stone for Rahu, though some sources suggest lapis lazuli instead; traditions vary.",
    },
  },
  Ketu: {
    graha: "Ketu",
    sanskrit: "Ketu",
    english: "Ketu",
    nature: "chaya",
    isNaturalBenefic: false,
    karaka: "detachment, spirituality, intuition, and release",
    keywords: ["detachment", "intuition", "spirituality", "release"],
    gifts: ["insight, detachment, and spiritual focus", "precision born of non-attachment"],
    challenges: ["confusion, isolation, and abrupt withdrawal", "loss of interest"],
    expression: "dissolves through detachment, intuition, and inward turning",
    gemstone: {
      name: "Cat's Eye",
      english: "Lehsunia",
      how_to_wear: "Set in silver and worn on the ring finger on a Tuesday.",
      mantra: "Om sram srim sraum sah ketave namah",
      note: "Cat's Eye (Lehsunia, vaidurya) is the commonly listed stone for Ketu, though sources differ and some list emerald instead; traditions vary.",
    },
  },
};

export function grahaProfile(graha: Graha): GrahaProfile {
  return GRAHA_PROFILES[graha];
}
