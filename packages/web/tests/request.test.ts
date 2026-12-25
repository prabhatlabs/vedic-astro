import { describe, expect, test } from "bun:test";
import {
  browserTimeZone,
  buildCalculationRequest,
  clockTime,
  createInitialForm,
  currentEvaluation,
  INITIAL_FORM,
  padTime,
  timeZoneOptions,
  validateBirthForm,
} from "../src/request.ts";

const SAMPLE_FORM = {
  ...INITIAL_FORM,
  timezone: "Asia/Kolkata",
  time_of_birth: "17:35",
};

describe("web request", () => {
  test("pads minute-only times and builds the shared calculation payload", () => {
    expect(padTime("17:35")).toBe("17:35:00");
    expect(
      buildCalculationRequest({
        ...SAMPLE_FORM,
        time_of_birth: "17:35",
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

  test("includes evaluation when a current moment is supplied", () => {
    const evaluation = currentEvaluation("Asia/Kolkata", new Date("2026-12-25T16:50:00Z"));
    expect(evaluation.timezone).toBe("Asia/Kolkata");
    expect(evaluation.date).toBe("2026-12-25");
    expect(evaluation.time).toBe("22:20:00");
    expect(buildCalculationRequest(SAMPLE_FORM, evaluation).evaluation).toEqual(evaluation);
  });

  test("keeps display-only name and place out of the calculation payload", () => {
    const payload = buildCalculationRequest(SAMPLE_FORM);
    expect(payload).not.toHaveProperty("full_name");
    expect(JSON.stringify(payload)).not.toContain("Prabhat");
    expect(JSON.stringify(payload)).not.toContain("Bilaspur");
  });

  test("rejects a missing place or unselected coordinates", () => {
    const errors = validateBirthForm({
      ...SAMPLE_FORM,
      place_of_birth: " ",
      latitude: "",
      longitude: "",
    });
    expect(errors.place_of_birth).toBeDefined();
    expect(
      validateBirthForm({
        ...SAMPLE_FORM,
        place_of_birth: "Bilaspur",
        latitude: "",
        longitude: "",
      }).place_of_birth,
    ).toBe("Select a birth place from the suggestions.");
  });

  test("defaults timezone from the browser and keeps birth time to hours and minutes", () => {
    const form = createInitialForm();
    expect(form.timezone).toBe(browserTimeZone());
    expect(form.time_of_birth).toBe("17:35");
    expect(clockTime("17:35:00")).toBe("17:35");
    expect(padTime("17:35:42")).toBe("17:35:00");
    expect(timeZoneOptions(form.timezone)).toContain(form.timezone);
  });
});
