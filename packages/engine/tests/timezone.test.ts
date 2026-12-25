import { describe, expect, test } from "bun:test";
import "../src/astronomy/use-native.ts";
import { EngineError } from "../src/errors.ts";
import { resolveLocalDateTime } from "../src/birth/timezone.ts";
import { calculateChart } from "../src/calculation/orchestrator.ts";

describe("timezone conversion", () => {
  test("converts Asia/Kolkata historical offset", () => {
    const resolved = resolveLocalDateTime("2000-05-15", "10:30:00", "Asia/Kolkata");
    expect(resolved.utc_datetime).toBe("2000-05-15T05:00:00Z");
    expect(resolved.utc_offset).toBe("+05:30");
  });

  test("accepts leap day", () => {
    const resolved = resolveLocalDateTime("2000-02-29", "12:00:00", "UTC");
    expect(resolved.utc_datetime).toBe("2000-02-29T12:00:00Z");
  });

  test("rejects invalid leap day", () => {
    expect(() => resolveLocalDateTime("2001-02-29", "12:00:00", "UTC")).toThrow(EngineError);
  });

  test("handles a day-boundary conversion", () => {
    const resolved = resolveLocalDateTime("2000-05-15", "02:00:00", "Asia/Kolkata");
    expect(resolved.utc_datetime).toBe("2000-05-14T20:30:00Z");
  });

  test("rejects a nonexistent DST local time", () => {
    expect(() => resolveLocalDateTime("2024-03-10", "02:30:00", "America/New_York")).toThrow(
      /does not exist/,
    );
  });

  test("requires disambiguation for an ambiguous DST local time", () => {
    expect(() => resolveLocalDateTime("2024-11-03", "01:30:00", "America/New_York")).toThrow(
      /ambiguous/,
    );
    const earlier = resolveLocalDateTime("2024-11-03", "01:30:00", "America/New_York", "earlier");
    const later = resolveLocalDateTime("2024-11-03", "01:30:00", "America/New_York", "later");
    expect(earlier.utc_datetime).toBe("2024-11-03T05:30:00Z");
    expect(later.utc_datetime).toBe("2024-11-03T06:30:00Z");
  });
});

describe("chart birth validation", () => {
  test("rejects server-timezone fallback by requiring IANA timezone", () => {
    expect(() =>
      calculateChart({
        birth: {
          date_of_birth: "2000-05-15",
          time_of_birth: "10:30:00",
          timezone: "Not/AZone",
          latitude: 21.25,
          longitude: 81.63,
        },
      }),
    ).toThrow(/timezone/i);
  });
});
