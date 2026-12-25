import { describe, expect, test } from "bun:test";
import { buildCalculationRequest, padTime } from "../src/request.ts";

describe("web request", () => {
  test("pads minute-only times and builds the shared calculation payload", () => {
    expect(padTime("17:35")).toBe("17:35:00");
    expect(
      buildCalculationRequest({
        date_of_birth: "2003-04-20",
        time_of_birth: "17:35",
        timezone: "Asia/Kolkata",
        latitude: "22.130416",
        longitude: "81.87079",
      }),
    ).toEqual({
      birth: {
        date_of_birth: "2003-04-20",
        time_of_birth: "17:35:00",
        timezone: "Asia/Kolkata",
        latitude: 22.130416,
        longitude: 81.87079,
      },
    });
  });
});
