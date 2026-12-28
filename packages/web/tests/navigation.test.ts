import { describe, expect, test } from "bun:test";
import {
  DEFAULT_KUNDLI_TAB,
  KUNDLI_TAB_IDS,
  MORE_DETAILS_TAB,
  SUMMARY_CARD_TABS,
  isKundliTabId,
  isLifeTabId,
  moreDetailsTarget,
  moreDetailsTargetForLifeTab,
  resolveKundliTab,
} from "../src/features/kundli/navigation.ts";

describe("kundli navigation", () => {
  test("summary is the default tab for missing or invalid params", () => {
    expect(DEFAULT_KUNDLI_TAB).toBe("summary");
    expect(resolveKundliTab(null)).toBe("summary");
    expect(resolveKundliTab(undefined)).toBe("summary");
    expect(resolveKundliTab("")).toBe("summary");
    expect(resolveKundliTab("nonsense")).toBe("summary");
    expect(resolveKundliTab("basic")).toBe("basic");
    expect(resolveKundliTab("report")).toBe("report");
  });

  test("recognises every tab id and the life sections", () => {
    for (const tab of KUNDLI_TAB_IDS) {
      expect(isKundliTabId(tab)).toBe(true);
    }
    expect(isKundliTabId("free-report")).toBe(false);
    expect(isLifeTabId("career")).toBe(true);
    expect(isLifeTabId("horoscope")).toBe(true);
    expect(isLifeTabId("summary")).toBe(false);
    expect(isLifeTabId("report")).toBe(false);
  });

  test("more-details actions resolve to the detailed views", () => {
    expect(MORE_DETAILS_TAB).toBe("report");
    expect(moreDetailsTarget()).toBe("report");
    expect(SUMMARY_CARD_TABS.map((card) => card.tab)).toEqual([
      "career",
      "marriage",
      "business",
      "future",
      "horoscope",
    ]);
    for (const card of SUMMARY_CARD_TABS) {
      expect(moreDetailsTargetForLifeTab(card.tab)).toBe(card.tab);
    }
  });
});
