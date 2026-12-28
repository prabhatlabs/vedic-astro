export const VARA_MEANINGS: Record<string, { planet: string; theme: string }> = {
  Ravivara: { planet: "Surya", theme: "vitality, authority, and clarity of purpose" },
  Somavara: { planet: "Chandra", theme: "emotion, receptivity, and domestic calm" },
  Mangalavara: { planet: "Mangala", theme: "courage, effort, and decisive action" },
  Budhavara: { planet: "Budha", theme: "learning, communication, and commerce" },
  Guruvara: { planet: "Guru", theme: "wisdom, teaching, and auspicious growth" },
  Shukravara: { planet: "Shukra", theme: "relationship, beauty, and enjoyment" },
  Shanivara: { planet: "Shani", theme: "discipline, endurance, and service" },
};

const TITHI_THEMES = [
  "beginnings and fresh initiative",
  "steady growth and cooperation",
  "courage and purposeful effort",
  "removal of obstacles and laying foundations",
  "learning, creativity, and good counsel",
  "service, competition, and overcoming resistance",
  "movement, nourishment, and exchange",
  "intensity, discipline, and focused effort",
  "dharma, devotion, and ethical resolve",
  "accomplishment and responsibility",
  "restraint, devotion, and inner discipline",
  "generosity and completion of duties",
  "auspicious effort and refinement",
  "purification and release of what is finished",
  "fulfilment and culmination",
];

export function tithiTheme(number: number): string {
  const normalized = ((number - 1) % 15) + 1;
  return TITHI_THEMES[normalized - 1] ?? "a mixed day of steady effort";
}

export function pakshaLabel(paksha: "shukla" | "krishna"): string {
  return paksha === "shukla" ? "waxing (Shukla)" : "waning (Krishna)";
}

export function panchangaYogaMeaning(name: string): string {
  return `${name} is one of the 27 nitya yogas; its quality colours the day's undertakings and is traditionally weighed alongside the tithi and nakshatra.`;
}

export function karanaMeaning(name: string): string {
  const fixed = ["Kimstughna", "Shakuni", "Chatushpada", "Naga"];
  if (fixed.includes(name)) return `${name} is a fixed karana, traditionally read as a decisive or finishing influence.`;
  return `${name} is a movable karana, traditionally read as a practical influence for routine and active work.`;
}
