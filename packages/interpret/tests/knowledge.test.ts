import { describe, expect, test } from "bun:test";
import { GRAHA_PROFILES } from "../src/knowledge/grahas.ts";
import {
  CHALLENGING_NITYA_YOGAS,
  KARANA_PROFILES,
  NITYA_YOGA_PROFILES,
  TITHI_PROFILES,
  tithiByName,
  tithiProfile,
} from "../src/knowledge/panchanga.ts";
import { YOGA_KNOWLEDGE } from "../src/knowledge/yogas.ts";

describe("bundled knowledge corrections", () => {
  test("tithi table has 30 entries with a distinct Amavasya theme", () => {
    expect(TITHI_PROFILES).toHaveLength(30);
    expect(TITHI_PROFILES.map((item) => item.number)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    const amavasya = tithiProfile(30);
    expect(amavasya?.name).toBe("Amavasya");
    expect(amavasya?.theme).toContain("renewal");
    expect(tithiProfile(15)?.name).toBe("Purnima");
    expect(tithiProfile(1)?.paksha).toBe("shukla");
    expect(tithiProfile(16)?.paksha).toBe("krishna");
    expect(tithiProfile(16)?.name).toBe("Pratipada");
    // Both engine spellings and common variants resolve.
    expect(tithiByName("Dvitiya")?.number).toBe(2);
    expect(tithiByName("Dwitiya")?.number).toBe(2);
    expect(tithiByName("Dvadashi")?.number).toBe(12);
    expect(tithiByName("Dwadashi")?.number).toBe(12);
    const themes = new Set(TITHI_PROFILES.map((item) => item.theme));
    expect(themes.size).toBe(30);
  });

  test("27 nitya yogas with exactly the nine traditionally challenging starts", () => {
    expect(NITYA_YOGA_PROFILES).toHaveLength(27);
    expect(CHALLENGING_NITYA_YOGAS).toEqual([
      "Vishkumbha",
      "Atiganda",
      "Shula",
      "Ganda",
      "Vyaghata",
      "Vajra",
      "Vyatipata",
      "Parigha",
      "Vaidhriti",
    ]);
  });

  test("11 karanas with challenging and supportive tones", () => {
    expect(KARANA_PROFILES).toHaveLength(11);
    const byName = new Map(KARANA_PROFILES.map((item) => [item.name, item]));
    for (const name of ["Vishti", "Shakuni", "Naga"]) {
      expect(byName.get(name)?.tone).toBe("challenging");
    }
    for (const name of ["Chatushpada", "Kimstughna", "Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija"]) {
      expect(byName.get(name)?.tone).toBe("supportive");
    }
    expect(KARANA_PROFILES.filter((item) => item.kind === "fixed").map((item) => item.name)).toEqual([
      "Kimstughna",
      "Shakuni",
      "Chatushpada",
      "Naga",
    ]);
  });

  test("gemstone notes flag variation and Blue Sapphire caution", () => {
    for (const profile of Object.values(GRAHA_PROFILES)) {
      expect(profile.gemstone.note.trim().length).toBeGreaterThan(10);
    }
    expect(GRAHA_PROFILES.Shani.gemstone.note.toLowerCase()).toContain("trial");
    expect(GRAHA_PROFILES.Rahu.gemstone.name).toBe("Hessonite");
    expect(GRAHA_PROFILES.Rahu.gemstone.note.toLowerCase()).toContain("vary");
    expect(GRAHA_PROFILES.Ketu.gemstone.name).toBe("Cat's Eye");
    expect(GRAHA_PROFILES.Ketu.gemstone.note.toLowerCase()).toContain("vary");
  });

  test("every bundled yoga has a plain tone", () => {
    for (const knowledge of Object.values(YOGA_KNOWLEDGE)) {
      expect(["supportive", "challenging", "mixed"]).toContain(knowledge.tone);
      expect(knowledge.definition).not.toMatch(/\bkendra\b|\btrickona\b/i);
    }
    expect(YOGA_KNOWLEDGE.kemadruma?.tone).toBe("mixed");
  });
});
