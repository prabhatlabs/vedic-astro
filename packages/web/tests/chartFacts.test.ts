import { describe, expect, test } from "bun:test";
import { RASHIS, type ChartResult } from "@vedic-astro/shared";
import {
  formatDashaFocus,
  formatHouseSummary,
  formatOccupants,
  houseFromRashi,
  houseOccupants,
  upcomingMahadashas,
} from "../src/features/kundli/chartFacts.ts";

const chart = {
  lagna: { rashi: "Kanya" },
  charts: {
    D1: {
      placements: [
        { graha: "Chandra", rashi: "Vrishchika", house: 3 },
        { graha: "Shukra", rashi: "Meena", house: 7 },
      ],
    },
    D10: { ascendant: { rashi: "Makara" } },
  },
  house_analysis: {
    houses: [
      { house: 10, rashi: "Mithuna", rashi_lord: "Budha", lord_rashi: "Mesha", lord_house: 8 },
    ],
  },
  dashas: {
    moon_nakshatra: "Jyeshtha",
    moon_nakshatra_lord: "Budha",
    mahadashas: [
      {
        id: "Shukra:2013",
        lord: "Shukra",
        current: true,
        start: "2013-01-01T00:00:00Z",
        end: "2033-01-01T00:00:00Z",
        antardashas: [{ id: "Shukra.Shani", lord: "Shani", current: true }],
      },
      {
        id: "Surya:2033",
        lord: "Surya",
        current: false,
        start: "2033-01-01T00:00:00Z",
        end: "2039-01-01T00:00:00Z",
      },
    ],
  },
} as unknown as ChartResult;

describe("chart facts", () => {
  test("reads house occupants, dasha focus, and upcoming periods from the chart", () => {
    expect(houseOccupants(chart, 7)).toEqual(["Shukra"]);
    expect(formatOccupants(houseOccupants(chart, 10))).toBe("None");
    expect(formatHouseSummary(chart, 10)).toContain("Mithuna");
    expect(formatDashaFocus(chart)).toContain("Shukra");
    expect(formatDashaFocus(chart)).toContain("Shani");
    expect(upcomingMahadashas(chart).map((period) => period.lord)).toEqual(["Shukra", "Surya"]);
    expect(houseFromRashi("Kanya", "Vrishchika", RASHIS)).toBe(3);
  });
});
