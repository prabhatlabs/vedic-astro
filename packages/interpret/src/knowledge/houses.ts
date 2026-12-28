export type HouseProfile = {
  house: number;
  sanskrit: string;
  english: string;
  significations: string[];
  focus: string;
  challenges: string;
};

export const HOUSE_PROFILES: Record<number, HouseProfile> = {
  1: {
    house: 1,
    sanskrit: "Tanu Bhava",
    english: "Self",
    significations: ["body", "temperament", "identity", "beginnings"],
    focus: "self, vitality, appearance, and the direction of the life",
    challenges: "self-absorption or uncertain self-image",
  },
  2: {
    house: 2,
    sanskrit: "Dhana Bhava",
    english: "Wealth",
    significations: ["wealth", "family", "speech", "resources"],
    focus: "earned wealth, family resources, speech, and sustenance",
    challenges: "overemphasis on accumulation or blunt speech",
  },
  3: {
    house: 3,
    sanskrit: "Sahaja Bhava",
    english: "Siblings & Courage",
    significations: ["siblings", "courage", "communication", "short journeys"],
    focus: "courage, communication, siblings, skills, and short journeys",
    challenges: "restlessness or friction with peers and siblings",
  },
  4: {
    house: 4,
    sanskrit: "Sukha Bhava",
    english: "Home & Comfort",
    significations: ["home", "mother", "comfort", "education", "property"],
    focus: "home, inner peace, mother, property, and foundational learning",
    challenges: "domestic restlessness or emotional insecurity",
  },
  5: {
    house: 5,
    sanskrit: "Putra Bhava",
    english: "Creativity & Children",
    significations: ["children", "creativity", "intelligence", "romance", "past good fortune"],
    focus: "creativity, children, intelligence, romance, and good fortune",
    challenges: "overconfidence or anxiety about recognition",
  },
  6: {
    house: 6,
    sanskrit: "Shatru Bhava",
    english: "Service & Obstacles",
    significations: ["health", "service", "competition", "debts", "daily work"],
    focus: "discipline, service, health routines, competition, and overcoming obstacles",
    challenges: "conflict, worry, or neglecting rest",
  },
  7: {
    house: 7,
    sanskrit: "Kalatra Bhava",
    english: "Partnership",
    significations: ["marriage", "business partners", "public", "contracts"],
    focus: "marriage, partnerships, contracts, and public relationships",
    challenges: "dependence on approval or conflict in close partnership",
  },
  8: {
    house: 8,
    sanskrit: "Ayur Bhava",
    english: "Transformation",
    significations: ["transformation", "hidden matters", "shared resources", "research", "renewal"],
    focus: "transformation, research, hidden matters, shared resources, and renewal",
    challenges: "fear of change or secrecy",
  },
  9: {
    house: 9,
    sanskrit: "Bhagya Bhava",
    english: "Fortune & Dharma",
    significations: ["fortune", "father", "guru", "dharma", "long journeys", "higher learning"],
    focus: "fortune, ethics, teachers, father, higher learning, and long journeys",
    challenges: "rigid belief or expecting fortune without effort",
  },
  10: {
    house: 10,
    sanskrit: "Karma Bhava",
    english: "Career & Status",
    significations: ["career", "status", "authority", "public work", "duty"],
    focus: "career, public standing, authority, and professional duty",
    challenges: "workaholism or conflict with authority",
  },
  11: {
    house: 11,
    sanskrit: "Labha Bhava",
    english: "Gains & Network",
    significations: ["gains", "income", "friends", "networks", "aspirations"],
    focus: "income, gains, friendships, networks, and long-term wishes",
    challenges: "scattered goals or relying on appearances",
  },
  12: {
    house: 12,
    sanskrit: "Vyaya Bhava",
    english: "Release & Foreign",
    significations: ["letting go", "foreign lands", "solitude", "release", "expenses"],
    focus: "release, foreign themes, solitude, spirituality, and rest",
    challenges: "escapism, overspending, or isolation",
  },
};

export function houseProfile(house: number): HouseProfile {
  const profile = HOUSE_PROFILES[house];
  if (!profile) throw new Error(`Invalid house ${house}`);
  return profile;
}

export function ordinal(value: number): string {
  const mod100 = value % 100;
  const suffix =
    mod100 >= 11 && mod100 <= 13
      ? "th"
      : value % 10 === 1
        ? "st"
        : value % 10 === 2
          ? "nd"
          : value % 10 === 3
            ? "rd"
            : "th";
  return `${value}${suffix}`;
}
