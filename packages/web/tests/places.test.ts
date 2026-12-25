import { describe, expect, test } from "bun:test";
import { formatPlaceLabel, parsePlaceResults } from "../src/api/places.ts";

describe("place search", () => {
  test("formats a city, region, and country label", () => {
    expect(
      formatPlaceLabel({
        name: "Bilaspur",
        admin1: "Chhattisgarh",
        country: "India",
      }),
    ).toBe("Bilaspur, Chhattisgarh, India");
  });

  test("maps geocoding results to coordinates and timezone", () => {
    expect(
      parsePlaceResults({
        results: [
          {
            id: 1275637,
            name: "Bilaspur",
            latitude: 22.08005,
            longitude: 82.15543,
            timezone: "Asia/Kolkata",
            country: "India",
            admin1: "Chhattisgarh",
          },
        ],
      }),
    ).toEqual([
      {
        id: "1275637",
        label: "Bilaspur, Chhattisgarh, India",
        latitude: 22.08005,
        longitude: 82.15543,
        timezone: "Asia/Kolkata",
      },
    ]);
  });

  test("drops duplicate place labels from search results", () => {
    expect(
      parsePlaceResults({
        results: [
          {
            id: 1,
            name: "Bilaspur",
            latitude: 28.88,
            longitude: 79.27,
            country: "India",
            admin1: "Uttar Pradesh",
          },
          {
            id: 2,
            name: "Bilaspur",
            latitude: 28.39,
            longitude: 77.62,
            country: "India",
            admin1: "Uttar Pradesh",
          },
        ],
      }),
    ).toHaveLength(1);
  });
});
