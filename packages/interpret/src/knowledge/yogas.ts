export type YogaKnowledge = {
  definition: string;
  effect: string;
};

export const YOGA_KNOWLEDGE: Record<string, YogaKnowledge> = {
  gajakesari: {
    definition: "Guru occupies a kendra (1st, 4th, 7th, or 10th) from Chandra without being combust or debilitated.",
    effect:
      "Traditionally indicates wisdom, reputation, and steady good fortune, with sound judgement and support from elders or teachers.",
  },
  budhaditya: {
    definition: "Surya and Budha occupy the same rashi.",
    effect:
      "Traditionally supports sharp intellect, articulate communication, administrative skill, and success in learning or commerce.",
  },
  ruchaka: {
    definition: "Mangala occupies a kendra from Lagna in its own or exaltation rashi.",
    effect: "Traditionally gives courage, command, physical vitality, and leadership in competitive fields.",
  },
  bhadra: {
    definition: "Budha occupies a kendra from Lagna in its own or exaltation rashi.",
    effect: "Traditionally gives intelligence, communication skill, commercial sense, and analytical success.",
  },
  hamsa: {
    definition: "Guru occupies a kendra from Lagna in its own or exaltation rashi.",
    effect: "Traditionally indicates wisdom, ethical standing, teaching ability, and respected counsel.",
  },
  malavya: {
    definition: "Shukra occupies a kendra from Lagna in its own or exaltation rashi.",
    effect: "Traditionally gives charm, artistic refinement, comfort, and fortunate relationships.",
  },
  sasa: {
    definition: "Shani occupies a kendra from Lagna in its own or exaltation rashi.",
    effect: "Traditionally gives discipline, authority, organisational endurance, and rise through sustained effort.",
  },
  chandra_mangala: {
    definition: "Chandra and Mangala occupy the same rashi.",
    effect:
      "Traditionally indicates emotional drive, earning capacity through enterprise, and strong motivation, though restlessness can accompany it.",
  },
  sunapha: {
    definition: "A graha other than Surya, Rahu, and Ketu occupies the 2nd house from Chandra.",
    effect: "Traditionally supports self-earned resources, articulateness, and reputation through one's own efforts.",
  },
  anapha: {
    definition: "A graha other than Surya, Rahu, and Ketu occupies the 12th house from Chandra.",
    effect: "Traditionally supports refinement, independence, and a reflective nature with good recuperative capacity.",
  },
  durudhara: {
    definition: "Grahas other than Surya, Rahu, and Ketu occupy both the 2nd and 12th houses from Chandra.",
    effect: "Traditionally indicates support and resources on both sides, generosity, and a balance of engagement and reflection.",
  },
  kemadruma: {
    definition: "No graha other than Surya, Rahu, and Ketu occupies the 2nd or 12th house from Chandra.",
    effect:
      "Traditionally associated with self-reliance, solitude, and fluctuating mental support; classical texts allow cancellation when Chandra is strong or well supported.",
  },
  raja: {
    definition:
      "A kendra lord and a trikona lord are associated by conjunction, mutual aspect, exchange, or yogakaraka ownership.",
    effect: "Traditionally indicates authority, rise in status, and support from influential people.",
  },
  dhana: {
    definition: "The 2nd and 11th lords are associated by conjunction, mutual aspect, or exchange.",
    effect: "Traditionally supports wealth accumulation, family resources, and growth of income.",
  },
  nabhasa_rajju: {
    definition: "All seven classical grahas occupy movable rashis.",
    effect: "Traditionally indicates an active, ambitious, and mobile life with strong initiative and frequent change.",
  },
  nabhasa_musala: {
    definition: "All seven classical grahas occupy fixed rashis.",
    effect: "Traditionally indicates a steadfast, principled, and enduring nature with concentration and persistence.",
  },
  nabhasa_nala: {
    definition: "All seven classical grahas occupy dual rashis.",
    effect: "Traditionally indicates an adaptable, versatile, and learning-oriented nature with skill in many fields.",
  },
};

export function yogaKnowledge(ruleId: string, name: string): YogaKnowledge {
  return (
    YOGA_KNOWLEDGE[ruleId] ?? {
      definition: `${name} is present according to the calculated Parashari rule conditions.`,
      effect: "Traditionally read as a supportive pattern, to be weighed with the strength of its participating grahas.",
    }
  );
}
