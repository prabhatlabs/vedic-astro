import {
  GUIDE_CATEGORY_IDS,
  INSIGHT_SCHEMA_VERSION,
  type GuideAnswer,
  type GuideCategory,
  type GuideCategoryId,
  type GuideTiming,
  type InsightGuide,
  type InsightConfidence,
  type InsightDashaReading,
  type InsightDoshaReading,
  type InsightFact,
  type InsightGemstoneReading,
  type InsightParagraph,
  type InsightPlanetReading,
  type InsightReport,
  type InsightSection,
  type InsightSource,
  type InsightSourceKind,
  type InsightSubsection,
  type InsightTldr,
  type InsightYogaReading,
  type InsightYogaTone,
  type ProductId,
} from "@vedic-astro/shared";
import { InterpretError } from "./errors.ts";

export type { InsightReport };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be a non-empty string`);
  }
  return value.trim();
}

function requireStringArray(value: unknown, field: string): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || !item.trim())) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be an array of non-empty strings`);
  }
  return value.map((item) => (item as string).trim());
}

function requireNonEmptyStringArray(value: unknown, field: string): string[] {
  const items = requireStringArray(value, field);
  if (items.length === 0) throw new InterpretError("INVALID_INSIGHT", `${field} must be non-empty`);
  return items;
}

function parseSubsections(value: unknown, field: string): InsightSubsection[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be a non-empty array`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `${field}[${index}] must be an object`);
    return {
      title: requireString(item.title, `${field}[${index}].title`),
      body: requireString(item.body, `${field}[${index}].body`),
    };
  });
}

function parseParagraphs(value: unknown, field: string): InsightParagraph[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be a non-empty array`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `${field}[${index}] must be an object`);
    const body = requireString(item.body, `${field}[${index}].body`);
    if (item.heading === undefined) return { body };
    return { heading: requireString(item.heading, `${field}[${index}].heading`), body };
  });
}

function parseFacts(value: unknown, field: string): InsightFact[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be a non-empty array`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `${field}[${index}] must be an object`);
    return {
      label: requireString(item.label, `${field}[${index}].label`),
      value: requireString(item.value, `${field}[${index}].value`),
    };
  });
}

function parseConfidence(value: unknown, field: string): InsightConfidence {
  if (value !== "low" && value !== "moderate" && value !== "high") {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be low, moderate, or high`);
  }
  return value;
}

function parsePlanetItems(value: unknown, field: string): InsightPlanetReading[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be a non-empty array`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `${field}[${index}] must be an object`);
    const house = item.house;
    if (house !== null && (typeof house !== "number" || !Number.isInteger(house))) {
      throw new InterpretError("INVALID_INSIGHT", `${field}[${index}].house must be a number or null`);
    }
    if (typeof item.pada !== "number" || !Number.isInteger(item.pada)) {
      throw new InterpretError("INVALID_INSIGHT", `${field}[${index}].pada must be an integer`);
    }
    if (typeof item.retrograde !== "boolean") {
      throw new InterpretError("INVALID_INSIGHT", `${field}[${index}].retrograde must be a boolean`);
    }
    return {
      graha: requireString(item.graha, `${field}[${index}].graha`),
      rashi: requireString(item.rashi, `${field}[${index}].rashi`),
      house,
      nakshatra: requireString(item.nakshatra, `${field}[${index}].nakshatra`),
      pada: item.pada,
      dignity: requireStringArray(item.dignity ?? [], `${field}[${index}].dignity`),
      retrograde: item.retrograde,
      reading: requireString(item.reading, `${field}[${index}].reading`),
      confidence: parseConfidence(item.confidence, `${field}[${index}].confidence`),
    };
  });
}

function parseDashaItems(value: unknown, field: string): InsightDashaReading[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be a non-empty array`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `${field}[${index}] must be an object`);
    if (typeof item.current !== "boolean") {
      throw new InterpretError("INVALID_INSIGHT", `${field}[${index}].current must be a boolean`);
    }
    return {
      lord: requireString(item.lord, `${field}[${index}].lord`),
      start: requireString(item.start, `${field}[${index}].start`),
      end: requireString(item.end, `${field}[${index}].end`),
      current: item.current,
      reading: requireString(item.reading, `${field}[${index}].reading`),
    };
  });
}

function parseYogaTone(value: unknown, field: string): InsightYogaTone {
  if (value !== "supportive" && value !== "challenging" && value !== "mixed") {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be supportive, challenging, or mixed`);
  }
  return value;
}

function parseSourceKind(value: unknown, field: string): InsightSourceKind {
  if (value !== "classical" && value !== "calculation" && value !== "modern") {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be classical, calculation, or modern`);
  }
  return value;
}

function parseTldr(value: unknown): InsightTldr {
  if (!isRecord(value)) throw new InterpretError("INVALID_INSIGHT", "tldr must be an object");
  const headline = requireString(value.headline, "tldr.headline");
  if (!Array.isArray(value.points) || value.points.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", "tldr.points must be a non-empty array");
  }
  const points = value.points.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `tldr.points[${index}] must be an object`);
    return {
      topic: requireString(item.topic, `tldr.points[${index}].topic`),
      body: requireString(item.body, `tldr.points[${index}].body`),
    };
  });
  return { headline, points };
}

function parseSources(value: unknown): InsightSource[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", "sources must be a non-empty array");
  }
  return value.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `sources[${index}] must be an object`);
    return {
      label: requireString(item.label, `sources[${index}].label`),
      detail: requireString(item.detail, `sources[${index}].detail`),
      kind: parseSourceKind(item.kind, `sources[${index}].kind`),
    };
  });
}

function parseYogaItems(value: unknown, field: string): InsightYogaReading[] {
  if (!Array.isArray(value)) throw new InterpretError("INVALID_INSIGHT", `${field} must be an array`);
  return value.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `${field}[${index}] must be an object`);
    return {
      rule_id: requireString(item.rule_id, `${field}[${index}].rule_id`),
      name: requireString(item.name, `${field}[${index}].name`),
      status: requireString(item.status, `${field}[${index}].status`),
      tone: parseYogaTone(item.tone, `${field}[${index}].tone`),
      definition: requireString(item.definition, `${field}[${index}].definition`),
      effect: requireString(item.effect, `${field}[${index}].effect`),
    };
  });
}

function parseDoshaItems(value: unknown, field: string): InsightDoshaReading[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be a non-empty array`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `${field}[${index}] must be an object`);
    return {
      key: requireString(item.key, `${field}[${index}].key`),
      name: requireString(item.name, `${field}[${index}].name`),
      status: requireString(item.status, `${field}[${index}].status`),
      reading: requireString(item.reading, `${field}[${index}].reading`),
    };
  });
}

function parseGemstoneItems(value: unknown, field: string): InsightGemstoneReading[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be a non-empty array`);
  }
  return value.map((item, index) => {
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `${field}[${index}] must be an object`);
    return {
      role: requireString(item.role, `${field}[${index}].role`),
      title: requireString(item.title, `${field}[${index}].title`),
      gemstone: requireString(item.gemstone, `${field}[${index}].gemstone`),
      how_to_wear: requireString(item.how_to_wear, `${field}[${index}].how_to_wear`),
      mantra: requireString(item.mantra, `${field}[${index}].mantra`),
      rationale: requireString(item.rationale, `${field}[${index}].rationale`),
      note: requireString(item.note, `${field}[${index}].note`),
    };
  });
}

function parseSection(value: unknown, index: number): InsightSection {
  if (!isRecord(value)) throw new InterpretError("INVALID_INSIGHT", `sections[${index}] must be an object`);
  const id = requireString(value.id, `sections[${index}].id`);
  const kind = requireString(value.kind, `sections[${index}].kind`);
  const title = requireString(value.title, `sections[${index}].title`);
  const field = `sections[${index}]`;

  switch (kind) {
    case "overview":
      return { id: "overview", kind: "overview", title, paragraphs: requireNonEmptyStringArray(value.paragraphs, `${field}.paragraphs`) };
    case "ascendant":
      return {
        id: "ascendant",
        kind: "ascendant",
        title,
        rashi: requireString(value.rashi, `${field}.rashi`),
        lord: requireString(value.lord, `${field}.lord`),
        subsections: parseSubsections(value.subsections, `${field}.subsections`),
      };
    case "planets":
      return { id: "planets", kind: "planets", title, items: parsePlanetItems(value.items, `${field}.items`) };
    case "dashas":
      return { id: "dashas", kind: "dashas", title, items: parseDashaItems(value.items, `${field}.items`) };
    case "yogas":
      return { id: "yogas", kind: "yogas", title, items: parseYogaItems(value.items, `${field}.items`) };
    case "doshas":
      return { id: "doshas", kind: "doshas", title, items: parseDoshaItems(value.items, `${field}.items`) };
    case "gemstones":
      return { id: "gemstones", kind: "gemstones", title, items: parseGemstoneItems(value.items, `${field}.items`) };
    case "paragraphs":
      return { id, kind: "paragraphs", title, items: parseParagraphs(value.items, `${field}.items`) };
    case "subsections":
      return { id, kind: "subsections", title, items: parseSubsections(value.items, `${field}.items`) };
    case "facts":
      return { id, kind: "facts", title, items: parseFacts(value.items, `${field}.items`) };
    default:
      throw new InterpretError("INVALID_INSIGHT", `${field}.kind is invalid`);
  }
}

function parseList<T>(value: unknown, field: string, parse: (item: Record<string, unknown>, field: string) => T): T[] {
  if (!Array.isArray(value)) throw new InterpretError("INVALID_INSIGHT", `${field} must be an array`);
  return value.map((item, index) => {
    const path = `${field}[${index}]`;
    if (!isRecord(item)) throw new InterpretError("INVALID_INSIGHT", `${path} must be an object`);
    return parse(item, path);
  });
}

function parseGuideEntry(item: Record<string, unknown>, field: string) {
  return {
    title: requireString(item.title, `${field}.title`),
    ...(item.label === undefined ? {} : { label: requireString(item.label, `${field}.label`) }),
    body: requireString(item.body, `${field}.body`),
  };
}

function parseGuideTiming(item: Record<string, unknown>, field: string): GuideTiming {
  const start = requireString(item.start, `${field}.start`);
  const end = requireString(item.end, `${field}.end`);
  if (!(Date.parse(start) <= Date.parse(end))) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must have a valid start and end`);
  }
  return { label: requireString(item.label, `${field}.label`), start, end };
}

function parseGuideAnswer(item: Record<string, unknown>, field: string): GuideAnswer {
  return {
    id: requireString(item.id, `${field}.id`),
    question: requireString(item.question, `${field}.question`),
    verdict: requireString(item.verdict, `${field}.verdict`),
    paragraphs: requireNonEmptyStringArray(item.paragraphs, `${field}.paragraphs`),
    items: parseList(item.items, `${field}.items`, parseGuideEntry),
    timing: parseList(item.timing, `${field}.timing`, parseGuideTiming),
    tips: requireStringArray(item.tips, `${field}.tips`),
    basis: requireStringArray(item.basis, `${field}.basis`),
  };
}

function parseGuideCategory(item: Record<string, unknown>, field: string): GuideCategory {
  const id = requireString(item.id, `${field}.id`);
  if (!(GUIDE_CATEGORY_IDS as readonly string[]).includes(id)) {
    throw new InterpretError("INVALID_INSIGHT", `${field}.id is invalid`);
  }
  const answers = parseList(item.answers, `${field}.answers`, parseGuideAnswer);
  if (answers.length === 0) throw new InterpretError("INVALID_INSIGHT", `${field}.answers must be non-empty`);
  return {
    id: id as GuideCategoryId,
    title: requireString(item.title, `${field}.title`),
    overview: requireString(item.overview, `${field}.overview`),
    answers,
  };
}

function parseGuide(value: unknown): InsightGuide {
  if (!isRecord(value)) throw new InterpretError("INVALID_INSIGHT", "guide must be an object");
  return {
    headline: requireString(value.headline, "guide.headline"),
    intro: requireString(value.intro, "guide.intro"),
    readings: parseList(value.readings, "guide.readings", (item, field) => ({
      id: requireString(item.id, `${field}.id`),
      ...parseGuideEntry(item, field),
    })),
    categories: parseList(value.categories, "guide.categories", parseGuideCategory),
    disclaimer: requireString(value.disclaimer, "guide.disclaimer"),
  };
}

export function validateInsightReport(value: unknown, product: ProductId): InsightReport {
  if (!isRecord(value)) throw new InterpretError("INVALID_INSIGHT", "Insight report must be an object");
  if (value.schema_version !== INSIGHT_SCHEMA_VERSION) {
    throw new InterpretError("INVALID_INSIGHT", `schema_version must be ${INSIGHT_SCHEMA_VERSION}`);
  }
  if (!Array.isArray(value.sections) || value.sections.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", "sections must be a non-empty array");
  }
  return {
    schema_version: INSIGHT_SCHEMA_VERSION,
    product,
    title: requireString(value.title, "title"),
    summary: requireString(value.summary, "summary"),
    tldr: parseTldr(value.tldr),
    sources: parseSources(value.sources),
    sections: value.sections.map((section, index) => parseSection(section, index)),
    guidance: requireNonEmptyStringArray(value.guidance, "guidance"),
    cautions: requireNonEmptyStringArray(value.cautions, "cautions"),
    qualifications: requireNonEmptyStringArray(value.qualifications, "qualifications"),
    ...(value.guide === undefined ? {} : { guide: parseGuide(value.guide) }),
  };
}

export function parseInsightJson(raw: string, product: ProductId): InsightReport {
  const trimmed = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new InterpretError("INVALID_INSIGHT", "Model output is not valid JSON");
  }
  return validateInsightReport(parsed, product);
}

export function insightLooksLikeChartDump(report: InsightReport): boolean {
  const blob = JSON.stringify(report).toLowerCase();
  return blob.includes("calculation_id") || blob.includes("degree_split") || blob.includes("julian_day");
}
