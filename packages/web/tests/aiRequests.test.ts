import { describe, expect, test } from "bun:test";
import type { InsightDocument } from "@vedic-astro/shared";
import { buildAskRequest, buildPolishRequest } from "../src/api/aiRequests.ts";

const DOCUMENT = { title: "Kundli in simple words" } as InsightDocument;
const BIRTH = {
  date_of_birth: "2003-04-20",
  time_of_birth: "17:35:00",
  timezone: "Asia/Kolkata",
  latitude: 22.130416,
  longitude: 81.87079,
};

describe("AI request builders", () => {
  test("polish request trims focus/language and omits empties", () => {
    expect(buildPolishRequest(DOCUMENT, { style: "simple", length: "short", language: " hi ", focus: " career " })).toEqual({
      document: DOCUMENT,
      options: { style: "simple", length: "short", language: "hi", focus: "career" },
    });
    expect(buildPolishRequest(DOCUMENT, { language: "  ", focus: "" }).options).toEqual({});
    expect(buildPolishRequest(DOCUMENT).options).toEqual({});
  });

  test("ask request bundles the insight request with a trimmed question", () => {
    expect(buildAskRequest({ birth: BIRTH }, "  When is a good work phase? ")).toEqual({
      birth: BIRTH,
      bundle: true,
      question: "When is a good work phase?",
    });
  });

  test("ask request bounds context and history", () => {
    const plain = buildAskRequest({ birth: BIRTH }, "Why?", { context: " ", history: [] });
    expect(plain).not.toHaveProperty("context");
    expect(plain).not.toHaveProperty("history");
    const history = Array.from({ length: 6 }, (_, i) => ({ question: `q${i}`, answer: "a".repeat(2500) }));
    const body = buildAskRequest({ birth: BIRTH }, "Why?", { context: " Will I own a home? ", history });
    expect(body.context).toBe("Will I own a home?");
    expect(body.history?.map((turn) => turn.question)).toEqual(["q2", "q3", "q4", "q5"]);
    expect(body.history?.[0]?.answer.length).toBe(2000);
  });
});
