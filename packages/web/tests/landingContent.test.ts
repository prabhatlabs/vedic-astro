import { expect, test } from "bun:test";
import { GUIDE_CATEGORY_IDS } from "@vedic-astro/shared";
import { LIFE_AREAS, SAMPLE_TABS } from "../src/features/landing/content.ts";

test("landing content covers every life area and fifteen answers", () => {
  expect(LIFE_AREAS.map((area) => area.id).sort()).toEqual([...GUIDE_CATEGORY_IDS].sort());
  expect(LIFE_AREAS.reduce((sum, area) => sum + area.count, 0)).toBe(15);
  expect(new Set(SAMPLE_TABS.map((tab) => tab.id)).size).toBe(SAMPLE_TABS.length);
});
