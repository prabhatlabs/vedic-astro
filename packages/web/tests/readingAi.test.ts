import { describe, expect, test } from "bun:test";
import type { InsightGuide } from "@vedic-astro/shared";
import { ORIGINAL_STYLE, friendlyAiError, isOriginal, resolveSource, styleKey, styleLabel, styleOptions, suggestionsFor } from "../src/features/kundli/ai/readingAi.ts";
import { KUNDLI_TAB_IDS } from "../src/features/kundli/navigation.ts";

const GUIDE = { categories: [{ id: "home", answers: [{ id: "house", question: "Will I own a home?" }] }] } as unknown as InsightGuide;

describe("reading AI helpers", () => {
  test("offers a few suggestions for each section", () => {
    for (const tab of KUNDLI_TAB_IDS) {
      const list = suggestionsFor(tab);
      expect(list.length).toBeGreaterThanOrEqual(3);
      expect(list.length).toBeLessThanOrEqual(4);
    }
    expect(suggestionsFor("career")).not.toEqual(suggestionsFor("health"));
    expect(suggestionsFor("horoscope", "weekly")[0]).toContain("this week");
    expect(suggestionsFor("career", "daily", true)).not.toEqual(suggestionsFor("career"));
  });

  test("links only citations that match a guide answer", () => {
    expect(resolveSource(GUIDE, " will i own a home? ")).toEqual({ tab: "home", answerId: "house" });
    expect(resolveSource(GUIDE, "Career")).toBeNull();
    expect(resolveSource(undefined, "Will I own a home?")).toBeNull();
  });

  test("maps errors to friendly messages", () => {
    const error = (code: string, status: number) => Object.assign(new Error("raw server detail"), { code, status });
    expect(friendlyAiError(error("AI_FACT_DRIFT", 502))).toContain("drifted");
    expect(friendlyAiError(error("MISSING_API_KEY", 503))).toContain("not available");
    expect(friendlyAiError(error("REQUEST_FAILED", 0))).toContain("connection");
    expect(friendlyAiError(error("FREEAI_ERROR", 429))).toContain("wait");
    expect(friendlyAiError(error("EMPTY_COMPLETION", 502))).toContain("incomplete");
    expect(friendlyAiError(error("FREEAI_ERROR", 502))).not.toContain("raw");
    expect(friendlyAiError(null)).toContain("try again");
  });

  test("describes reading style presets", () => {
    expect(isOriginal(ORIGINAL_STYLE)).toBe(true);
    expect(isOriginal({ preset: "original", language: "hi" })).toBe(false);
    expect(styleOptions({ preset: "shorter", language: "en" })).toEqual({ style: "standard", length: "short", language: "en" });
    expect(styleLabel({ preset: "original", language: "hi" })).toBe("हिन्दी");
    expect(styleLabel({ preset: "warmer", language: "hi" })).toBe("Warmer · हिन्दी");
    expect(styleKey({ preset: "warmer", language: "en" })).not.toBe(styleKey({ preset: "warmer", language: "hi" }));
  });
});
