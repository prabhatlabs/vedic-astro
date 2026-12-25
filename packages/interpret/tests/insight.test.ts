import { describe, expect, test } from "bun:test";
import { insightLooksLikeChartDump, parseInsightJson } from "../src/insight.ts";

const VALID = {
  title: "Career reading",
  summary: "Work is traditionally tied to disciplined public effort.",
  insights: [
    {
      topic: "profession",
      prediction: "Career is traditionally indicated through steady responsibility.",
      timing: "Current Shukra mahadasha, Shani antardasha",
      supporting_facts: ["Shani in 10th", "D10 lagna Makara"],
      confidence: "moderate",
    },
  ],
  guidance: ["Prefer patient professional growth."],
  cautions: ["The 10th lord placement should be weighed with dasha timing."],
  qualifications: ["Traditional Jyotish interpretation, not a scientific forecast"],
};

describe("insight schema", () => {
  test("accepts structured insight JSON", () => {
    const report = parseInsightJson(JSON.stringify(VALID), "career");
    expect(report.product).toBe("career");
    expect(report.insights[0]?.supporting_facts).toContain("Shani in 10th");
    expect(insightLooksLikeChartDump(report)).toBe(false);
  });

  test("rejects markdown chart dumps", () => {
    expect(() => parseInsightJson("# Natal chart report\n\nLagna Kanya", "kundli")).toThrow();
  });

  test("rejects insights without supporting facts", () => {
    expect(() =>
      parseInsightJson(
        JSON.stringify({
          ...VALID,
          insights: [{ ...VALID.insights[0], supporting_facts: [] }],
        }),
        "career",
      ),
    ).toThrow();
  });
});
