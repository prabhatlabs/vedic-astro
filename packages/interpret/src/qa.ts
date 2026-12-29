import type { InsightGuide, InsightReport, InsightSection } from "@vedic-astro/shared";
import { InterpretError } from "./errors.ts";

export type ReportQaIssue = {
  field: string;
  message: string;
};

const SANSKRIT_GRAHAS = /\b(Surya|Chandra|Mangala|Budha|Guru|Shukra|Shani)\b/;
const SANSKRIT_RASHIS =
  /\b(Mesha|Vrishabha|Mithuna|Karka|Simha|Kanya|Tula|Vrishchika|Dhanu|Makara|Kumbha|Meena)\b/;
const JARGON =
  /\b(lagna|nakshatra|pada|dasha|mahadasha|antardasha|pratyantardasha|karaka|shadbala|combust|retrograde|debilitated|exalted|moolatrikona|swakshetra|kendra|trikona|dusthana|rashi|graha|ascendant)\b/i;
const HOUSE_NUMBER =
  /\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|\d+(st|nd|rd|th))\s+house\b/i;
const ISO_DATE = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const HUMAN_DATE = /\b\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\b/;
const DEGREE = /°/;

/** Prose strings a non-specialist reads as sentences (data/facts excluded). */
export function collectProseStrings(report: InsightReport): string[] {
  const out: string[] = [
    report.title,
    report.summary,
    report.tldr.headline,
    ...report.tldr.points.flatMap((item) => [item.topic, item.body]),
    ...report.guidance,
    ...report.cautions,
    ...report.qualifications,
  ];
  for (const section of report.sections) {
    if (section.kind === "overview") out.push(...section.paragraphs);
    else if (section.kind === "ascendant") out.push(...section.subsections.flatMap((item) => [item.title, item.body]));
    else if (section.kind === "planets") out.push(...section.items.map((item) => item.reading));
    else if (section.kind === "dashas") out.push(...section.items.map((item) => item.reading));
    else if (section.kind === "yogas") out.push(...section.items.map((item) => item.effect));
    else if (section.kind === "paragraphs") out.push(...section.items.flatMap((item) => [item.heading ?? "", item.body]));
    else if (section.kind === "subsections") out.push(...section.items.flatMap((item) => [item.title, item.body]));
    // doshas readings and facts grids are detailed/data views, excluded.
  }
  return out.filter((text) => text.trim().length > 0);
}

const GUIDE_TERMS =
  /\b(sun|moon|mars|mercury|jupiter|venus|saturn|rahu|ketu|planets?|planetary|zodiac|horoscope chart|birth chart|transits?|doshas?|yogas?|dasa|tithi|karana|navamsa|benefics?|malefics?|lord|sade sati|manglik|aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces|D\d{1,2})\b/i;

/** Guide prose a reader sees. Source labels, timing and technical basis are excluded. */
export function collectGuideStrings(guide: InsightGuide): string[] {
  return [
    guide.headline,
    guide.intro,
    guide.disclaimer,
    ...guide.readings.flatMap((item) => [item.title, item.body]),
    ...guide.categories.flatMap((category) => [
      category.title,
      category.overview,
      ...category.answers.flatMap((item) => [
        item.question,
        item.verdict,
        ...item.paragraphs,
        ...item.items.flatMap((entry) => [entry.title, entry.body]),
        ...item.timing.map((entry) => entry.label),
        ...item.tips,
      ]),
    ]),
  ];
}

export function findGuideJargon(text: string): string | null {
  for (const pattern of [GUIDE_TERMS, SANSKRIT_GRAHAS, SANSKRIT_RASHIS, JARGON, HOUSE_NUMBER, ISO_DATE, HUMAN_DATE, DEGREE]) {
    const match = pattern.exec(text);
    if (match) return match[0];
  }
  return null;
}

/** Deterministic QA (Phase 0): plain-language and completeness checks. */
export function lintInsightReport(report: InsightReport): ReportQaIssue[] {
  const issues: ReportQaIssue[] = [];
  if (!report.tldr.headline.trim()) issues.push({ field: "tldr.headline", message: "TL;DR headline is empty" });
  if (report.tldr.points.length === 0) issues.push({ field: "tldr.points", message: "TL;DR has no points" });
  report.tldr.points.forEach((item, index) => {
    if (!item.topic.trim() || !item.body.trim()) {
      issues.push({ field: `tldr.points[${index}]`, message: "TL;DR point topic/body must be non-empty" });
    }
  });
  if (report.sources.length === 0) issues.push({ field: "sources", message: "sources must be non-empty" });
  for (const source of report.sources) {
    if (source.detail.trim().length < 20) {
      issues.push({ field: `sources.${source.label}`, message: "source detail is too thin" });
    }
  }
  for (const section of report.sections) {
    if (section.kind === "gemstones") {
      for (const item of section.items) {
        if (!item.note.trim()) issues.push({ field: `gemstones.${item.role}.note`, message: "gemstone note is empty" });
      }
    }
    if (section.kind === "yogas") {
      for (const item of section.items) {
        if (!["supportive", "challenging", "mixed"].includes(item.tone)) {
          issues.push({ field: `yogas.${item.rule_id}.tone`, message: "yoga tone is invalid" });
        }
      }
    }
  }
  for (const text of collectProseStrings(report)) {
    if (SANSKRIT_GRAHAS.test(text)) issues.push({ field: "prose", message: `Sanskrit planet name in prose: ${text.slice(0, 80)}` });
    else if (SANSKRIT_RASHIS.test(text)) issues.push({ field: "prose", message: `Sanskrit sign name in prose: ${text.slice(0, 80)}` });
    else if (JARGON.test(text)) issues.push({ field: "prose", message: `Technical jargon in prose: ${text.slice(0, 80)}` });
    else if (HOUSE_NUMBER.test(text)) issues.push({ field: "prose", message: `House number in prose: ${text.slice(0, 80)}` });
    else if (ISO_DATE.test(text) || HUMAN_DATE.test(text)) issues.push({ field: "prose", message: `Calendar date in prose: ${text.slice(0, 80)}` });
    else if (DEGREE.test(text)) issues.push({ field: "prose", message: `Degree value in prose: ${text.slice(0, 80)}` });
  }
  for (const text of report.guide ? collectGuideStrings(report.guide) : []) {
    const term = findGuideJargon(text);
    if (term) issues.push({ field: "guide", message: `Technical term "${term}" in guide: ${text.slice(0, 80)}` });
  }
  return issues;
}

export function collectNumbers(value: unknown, into = new Set<string>()): Set<string> {
  if (typeof value === "string") {
    for (const match of value.matchAll(/-?\d+(?:\.\d+)?/g)) into.add(match[0]);
  } else if (typeof value === "number") {
    into.add(String(value));
  } else if (Array.isArray(value)) {
    for (const item of value) collectNumbers(item, into);
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value as Record<string, unknown>)) collectNumbers(item, into);
  }
  return into;
}

function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function drift(message: string): never {
  throw new InterpretError("AI_FACT_DRIFT", message);
}

function assertSectionDataUnchanged(original: InsightSection, polished: InsightSection): void {
  if (original.id !== polished.id || original.kind !== polished.kind) {
    drift(`Section changed from ${original.id}/${original.kind} to ${polished.id}/${polished.kind}`);
  }
  if (original.kind === "ascendant" && polished.kind === "ascendant") {
    if (original.rashi !== polished.rashi || original.lord !== polished.lord) drift("Ascendant data changed");
  }
  if (original.kind === "planets" && polished.kind === "planets") {
    if (original.items.length !== polished.items.length) drift("Planet item count changed");
    original.items.forEach((item, index) => {
      const next = polished.items[index];
      if (!next) return drift("Planet item missing");
      const keys = ["graha", "rashi", "house", "nakshatra", "pada", "dignity", "retrograde"] as const;
      for (const key of keys) {
        if (!sameJson(item[key], next[key])) drift(`Planet data field ${key} changed for ${item.graha}`);
      }
    });
  }
  if (original.kind === "dashas" && polished.kind === "dashas") {
    if (original.items.length !== polished.items.length) drift("Life-phase item count changed");
    original.items.forEach((item, index) => {
      const next = polished.items[index];
      if (!next) return drift("Life-phase item missing");
      if (item.lord !== next.lord || item.start !== next.start || item.end !== next.end || item.current !== next.current) {
        drift("Life-phase data changed");
      }
    });
  }
  if (original.kind === "yogas" && polished.kind === "yogas") {
    if (original.items.length !== polished.items.length) drift("Pattern item count changed");
    original.items.forEach((item, index) => {
      const next = polished.items[index];
      if (!next) return drift("Pattern item missing");
      if (item.rule_id !== next.rule_id || item.name !== next.name || item.status !== next.status || item.tone !== next.tone) {
        drift(`Pattern data changed for ${item.rule_id}`);
      }
    });
  }
  if (original.kind === "doshas" && polished.kind === "doshas") {
    if (original.items.length !== polished.items.length) drift("Pattern-to-handle item count changed");
    original.items.forEach((item, index) => {
      const next = polished.items[index];
      if (!next) return drift("Pattern-to-handle item missing");
      if (item.key !== next.key || item.name !== next.name || item.status !== next.status) {
        drift(`Pattern-to-handle data changed for ${item.key}`);
      }
    });
  }
  if (original.kind === "gemstones" && polished.kind === "gemstones") {
    if (original.items.length !== polished.items.length) drift("Gemstone item count changed");
    original.items.forEach((item, index) => {
      const next = polished.items[index];
      if (!next) return drift("Gemstone item missing");
      if (
        item.role !== next.role ||
        item.gemstone !== next.gemstone ||
        item.how_to_wear !== next.how_to_wear ||
        item.mantra !== next.mantra
      ) {
        drift(`Gemstone data changed for ${item.role}`);
      }
    });
  }
}

function guideFacts(guide: InsightGuide | undefined) {
  if (!guide) return null;
  return {
    readings: guide.readings.map((item) => [item.id, item.label]),
    categories: guide.categories.map((category) => [
      category.id,
      category.answers.map((item) => [
        item.id,
        item.paragraphs.length,
        item.tips.length,
        item.items.map((entry) => [entry.label, item.id === "gemstones" ? entry.title : null]),
        item.timing.map((entry) => [entry.start, entry.end]),
        item.basis,
      ]),
    ]),
  };
}

/**
 * Guard against AI fact drift: structured data fields must be identical and
 * every number in the polished report must already exist in the original.
 */
export function assertNoFactDrift(original: InsightReport, polished: InsightReport): void {
  if (original.product !== polished.product) drift("Product changed");
  if (original.sections.length !== polished.sections.length) drift("Section count changed");
  original.sections.forEach((section, index) => {
    const next = polished.sections[index];
    if (!next) return drift("Section missing");
    assertSectionDataUnchanged(section, next);
  });
  if (!sameJson(guideFacts(original.guide), guideFacts(polished.guide))) drift("Guide data changed");
  const originalNumbers = collectNumbers(original);
  for (const token of collectNumbers(polished)) {
    if (!originalNumbers.has(token)) drift(`New number ${token} introduced by AI rewrite`);
  }
}
