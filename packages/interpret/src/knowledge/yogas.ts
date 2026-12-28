import type { InsightYogaTone } from "@vedic-astro/shared";

export type YogaKnowledge = {
  definition: string;
  effect: string;
  tone: InsightYogaTone;
};

export const YOGA_KNOWLEDGE: Record<string, YogaKnowledge> = {
  gajakesari: {
    definition: "Jupiter sits in one of the four most important positions counted from the Moon, and is not weakened.",
    effect:
      "Traditionally indicates wisdom, reputation, and steady good fortune, with sound judgement and support from elders or teachers.",
    tone: "supportive",
  },
  budhaditya: {
    definition: "The Sun and Mercury sit together in the same sign.",
    effect:
      "Traditionally supports sharp intellect, articulate communication, administrative skill, and success in learning or business.",
    tone: "supportive",
  },
  ruchaka: {
    definition: "Mars sits in one of the four most important positions from the rising sign, in its own or strongest sign.",
    effect: "Traditionally gives courage, command, physical energy, and leadership in competitive fields.",
    tone: "supportive",
  },
  bhadra: {
    definition: "Mercury sits in one of the four most important positions from the rising sign, in its own or strongest sign.",
    effect: "Traditionally gives intelligence, communication skill, business sense, and analytical success.",
    tone: "supportive",
  },
  hamsa: {
    definition: "Jupiter sits in one of the four most important positions from the rising sign, in its own or strongest sign.",
    effect: "Traditionally indicates wisdom, ethical standing, teaching ability, and respected counsel.",
    tone: "supportive",
  },
  malavya: {
    definition: "Venus sits in one of the four most important positions from the rising sign, in its own or strongest sign.",
    effect: "Traditionally gives charm, artistic refinement, comfort, and fortunate relationships.",
    tone: "supportive",
  },
  sasa: {
    definition: "Saturn sits in one of the four most important positions from the rising sign, in its own or strongest sign.",
    effect: "Traditionally gives discipline, authority, organisational endurance, and rise through sustained effort.",
    tone: "supportive",
  },
  chandra_mangala: {
    definition: "The Moon and Mars sit together in the same sign.",
    effect:
      "Traditionally indicates emotional drive, earning capacity through enterprise, and strong motivation, though restlessness can accompany it.",
    tone: "mixed",
  },
  sunapha: {
    definition: "A planet other than the Sun, Rahu, or Ketu sits just after the Moon.",
    effect: "Traditionally supports self-earned resources, articulateness, and reputation through one's own efforts.",
    tone: "supportive",
  },
  anapha: {
    definition: "A planet other than the Sun, Rahu, or Ketu sits just before the Moon.",
    effect: "Traditionally supports refinement, independence, and a reflective nature with good recuperative capacity.",
    tone: "supportive",
  },
  durudhara: {
    definition: "Planets other than the Sun, Rahu, and Ketu sit on both sides of the Moon.",
    effect: "Traditionally indicates support and resources on both sides, generosity, and a balance of engagement and reflection.",
    tone: "supportive",
  },
  kemadruma: {
    definition: "No planet other than the Sun, Rahu, or Ketu sits on either side of the Moon.",
    effect:
      "Traditionally associated with self-reliance, solitude, and fluctuating emotional support; classical tradition allows this pattern to soften when the Moon itself is strong or well supported.",
    tone: "mixed",
  },
  raja: {
    definition:
      "The rulers of an important angle and a fortunate area are linked by being together, looking at each other, swapping signs, or through one planet covering both roles.",
    effect: "Traditionally indicates authority, rise in status, and support from influential people.",
    tone: "supportive",
  },
  dhana: {
    definition: "The rulers of money and gains are linked by being together, looking at each other, or swapping signs.",
    effect: "Traditionally supports building wealth, family resources, and growth of income.",
    tone: "supportive",
  },
  nabhasa_rajju: {
    definition: "All seven classical planets occupy movable signs.",
    effect: "Traditionally indicates an active, ambitious, and mobile life with strong initiative and frequent change.",
    tone: "mixed",
  },
  nabhasa_musala: {
    definition: "All seven classical planets occupy fixed signs.",
    effect: "Traditionally indicates a steadfast, principled, and enduring nature with concentration and persistence.",
    tone: "supportive",
  },
  nabhasa_nala: {
    definition: "All seven classical planets occupy dual signs.",
    effect: "Traditionally indicates an adaptable, versatile, and learning-oriented nature with skill in many fields.",
    tone: "mixed",
  },
};

export function yogaKnowledge(ruleId: string, name: string): YogaKnowledge {
  return (
    YOGA_KNOWLEDGE[ruleId] ?? {
      definition: `${name} appears present under the calculated traditional rule for this pattern.`,
      effect: "Traditionally read as a supportive pattern, to be weighed with the strength of the planets involved.",
      tone: "supportive",
    }
  );
}
