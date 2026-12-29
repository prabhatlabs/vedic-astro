import { describe, expect, test } from "bun:test";
import {
  DEFAULT_KUNDLI_TAB,
  KUNDLI_TAB_IDS,
  NAV_GROUPS,
  adjacentTabs,
  isGuideTabId,
  isKundliTabId,
  resolveKundliTab,
  resolveTechnicalView,
} from "../src/features/kundli/navigation.ts";

describe("kundli navigation", () => {
  test("about is the default tab for missing or invalid params", () => {
    expect(DEFAULT_KUNDLI_TAB).toBe("about");
    for (const value of [null, undefined, "", "nonsense", "toString"]) expect(resolveKundliTab(value)).toBe("about");
  });

  test("recognises every tab and the guide categories", () => {
    for (const tab of KUNDLI_TAB_IDS) {
      expect(isKundliTabId(tab)).toBe(true);
      expect(resolveKundliTab(tab)).toBe(tab);
    }
    expect(isGuideTabId("career")).toBe(true);
    expect(isGuideTabId("horoscope")).toBe(false);
    expect(isGuideTabId("technical")).toBe(false);
  });

  test("maps old tab links", () => {
    expect(resolveKundliTab("summary")).toBe("about");
    expect(resolveKundliTab("marriage")).toBe("family");
    expect(resolveKundliTab("business")).toBe("career");
    expect(resolveKundliTab("charts")).toBe("technical");
    expect(resolveTechnicalView(null, "charts")).toBe("charts");
    expect(resolveTechnicalView(null, "report")).toBe("reading");
    expect(resolveTechnicalView("topics", "technical")).toBe("topics");
    expect(resolveTechnicalView("bad", "technical")).toBe("profile");
  });

  test("groups every tab once and pages through them in order", () => {
    const order = NAV_GROUPS.flatMap((group) => group.tabs);
    expect([...order].sort()).toEqual([...KUNDLI_TAB_IDS].sort());
    expect(adjacentTabs("about")).toEqual({ previous: null, next: "horoscope" });
    expect(adjacentTabs("horoscope")).toEqual({ previous: "about", next: "family" });
    expect(adjacentTabs("technical")).toEqual({ previous: "education", next: null });
  });
});
