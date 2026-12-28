import { describe, expect, test } from "bun:test";
import { INSIGHT_SCHEMA_VERSION } from "@vedic-astro/shared";
import { insightLooksLikeChartDump, parseInsightJson } from "../src/insight.ts";

const VALID = {
  schema_version: INSIGHT_SCHEMA_VERSION,
  title: "Career reading",
  summary: "Work is traditionally tied to disciplined public effort.",
  tldr: {
    headline: "Work rewards patience.",
    points: [{ topic: "Your nature", body: "Steady effort is favoured." }],
  },
  sources: [
    { label: "Classical Parashari tradition", detail: "Traditional themes.", kind: "classical" },
    { label: "Calculated chart positions", detail: "Calculated positions.", kind: "calculation" },
    { label: "Plain-language wording", detail: "Modern wording.", kind: "modern" },
  ],
  sections: [
    {
      id: "overview",
      kind: "overview",
      title: "Overview",
      paragraphs: ["Career is read from the 10th house and its lord."],
    },
    {
      id: "career",
      kind: "paragraphs",
      title: "Career Indications",
      items: [
        {
          heading: "10th house",
          body: "The 10th house is Makara, ruled by Shani, placed in the 2nd house.",
        },
      ],
    },
    {
      id: "planets",
      kind: "planets",
      title: "Planetary Predictions",
      items: [
        {
          graha: "Shani",
          rashi: "Vrishabha",
          house: 9,
          nakshatra: "Rohini",
          pada: 2,
          dignity: [],
          retrograde: false,
          reading: "Shani occupies the 9th house in Vrishabha.",
          confidence: "moderate",
        },
      ],
    },
    {
      id: "gemstones",
      kind: "gemstones",
      title: "Gemstone Recommendations",
      items: [
        {
          role: "life",
          title: "Life stone",
          gemstone: "Blue Sapphire (Neelam)",
          how_to_wear: "Set in gold and worn on the middle finger on a Saturday evening.",
          mantra: "Om shram shrim shraum sah shanaishcharaya namah",
          rationale: "The rising sign is ruled by Saturn.",
          note: "Blue Sapphire is often tried cautiously first.",
        },
      ],
    },
  ],
  guidance: ["Prefer patient professional growth."],
  cautions: ["The 10th lord placement should be weighed with dasha timing."],
  qualifications: ["Traditional Jyotish interpretation, not a scientific forecast"],
};

describe("insight schema", () => {
  test("accepts structured sectioned insight JSON", () => {
    const report = parseInsightJson(JSON.stringify(VALID), "career");
    expect(report.schema_version).toBe(INSIGHT_SCHEMA_VERSION);
    expect(report.product).toBe("career");
    expect(report.sections.map((section) => section.kind)).toEqual([
      "overview",
      "paragraphs",
      "planets",
      "gemstones",
    ]);
    expect(insightLooksLikeChartDump(report)).toBe(false);
  });

  test("rejects markdown chart dumps", () => {
    expect(() => parseInsightJson("# Natal chart report\n\nLagna Kanya", "kundli")).toThrow();
  });

  test("rejects the retired flat insight shape", () => {
    expect(() =>
      parseInsightJson(
        JSON.stringify({
          title: "Old",
          summary: "Old flat shape",
          insights: [],
          guidance: ["a"],
          cautions: ["b"],
          qualifications: ["c"],
        }),
        "career",
      ),
    ).toThrow();
  });

  test("rejects reports without a tldr or sources", () => {
    const { tldr: _tldr, ...noTldr } = VALID;
    expect(() => parseInsightJson(JSON.stringify(noTldr), "career")).toThrow();
    const { sources: _sources, ...noSources } = VALID;
    expect(() => parseInsightJson(JSON.stringify(noSources), "career")).toThrow();
  });

  test("rejects yoga items without a tone and gemstones without a note", () => {
    const withYoga = {
      ...VALID,
      sections: [
        ...VALID.sections,
        {
          id: "yogas",
          kind: "yogas",
          title: "Patterns",
          items: [
            { rule_id: "kemadruma", name: "Kemadruma", status: "present", definition: "No planet beside the Moon.", effect: "Self-reliance." },
          ],
        },
      ],
    };
    expect(() => parseInsightJson(JSON.stringify(withYoga), "career")).toThrow();
    const withTone = {
      ...withYoga,
      sections: [
        ...withYoga.sections.slice(0, -1),
        {
          id: "yogas",
          kind: "yogas",
          title: "Patterns",
          items: [
            {
              rule_id: "kemadruma",
              name: "Kemadruma",
              status: "present",
              tone: "mixed",
              definition: "No planet beside the Moon.",
              effect: "Self-reliance.",
            },
          ],
        },
      ],
    };
    expect(parseInsightJson(JSON.stringify(withTone), "career").sections.some((section) => section.kind === "yogas")).toBe(true);
  });

  test("rejects malformed sections", () => {
    expect(() =>
      parseInsightJson(
        JSON.stringify({
          ...VALID,
          sections: [{ id: "overview", kind: "overview", title: "Overview", paragraphs: [] }],
        }),
        "career",
      ),
    ).toThrow();
    expect(() =>
      parseInsightJson(
        JSON.stringify({
          ...VALID,
          sections: [{ id: "unknown", kind: "mystery", title: "Unknown", items: [] }],
        }),
        "career",
      ),
    ).toThrow();
  });
});
