import type { CalculationRequest } from "./chart.ts";
import type { HoroscopePeriod, MatchingGender } from "./catalog.ts";
import type { GUIDE_CATEGORY_IDS, PRODUCTS } from "./constants.ts";
import { INSIGHT_SCHEMA_VERSION } from "./constants.ts";

export type ProductId = (typeof PRODUCTS)[number];

export type InsightConfidence = "low" | "moderate" | "high";

export type InsightSubsection = {
  title: string;
  body: string;
};

export type InsightParagraph = {
  heading?: string;
  body: string;
};

export type InsightFact = {
  label: string;
  value: string;
};

export type InsightPlanetReading = {
  graha: string;
  rashi: string;
  house: number | null;
  nakshatra: string;
  pada: number;
  dignity: string[];
  retrograde: boolean;
  reading: string;
  confidence: InsightConfidence;
};

export type InsightDashaReading = {
  lord: string;
  start: string;
  end: string;
  current: boolean;
  reading: string;
};

export type InsightYogaTone = "supportive" | "challenging" | "mixed";

export type InsightTldrPoint = {
  topic: string;
  body: string;
};

export type InsightTldr = {
  headline: string;
  points: InsightTldrPoint[];
};

export type InsightSourceKind = "classical" | "calculation" | "modern";

export type InsightSource = {
  label: string;
  detail: string;
  kind: InsightSourceKind;
};

export type InsightYogaReading = {
  rule_id: string;
  name: string;
  status: string;
  tone: InsightYogaTone;
  definition: string;
  effect: string;
};

export type InsightDoshaReading = {
  key: string;
  name: string;
  status: string;
  reading: string;
};

export type InsightGemstoneReading = {
  role: string;
  title: string;
  gemstone: string;
  how_to_wear: string;
  mantra: string;
  rationale: string;
  note: string;
};

export type InsightSection =
  | { id: "overview"; kind: "overview"; title: string; paragraphs: string[] }
  | {
      id: "ascendant";
      kind: "ascendant";
      title: string;
      rashi: string;
      lord: string;
      subsections: InsightSubsection[];
    }
  | { id: "planets"; kind: "planets"; title: string; items: InsightPlanetReading[] }
  | { id: "dashas"; kind: "dashas"; title: string; items: InsightDashaReading[] }
  | { id: "yogas"; kind: "yogas"; title: string; items: InsightYogaReading[] }
  | { id: "doshas"; kind: "doshas"; title: string; items: InsightDoshaReading[] }
  | { id: "gemstones"; kind: "gemstones"; title: string; items: InsightGemstoneReading[] }
  | { id: string; kind: "paragraphs"; title: string; items: InsightParagraph[] }
  | { id: string; kind: "subsections"; title: string; items: InsightSubsection[] }
  | { id: string; kind: "facts"; title: string; items: InsightFact[] };

export type GuideCategoryId = (typeof GUIDE_CATEGORY_IDS)[number];

/** A short plain-language reading (personality trait or horoscope topic). */
export type GuideReading = {
  id: string;
  title: string;
  /** Optional source label, e.g. "Based on your birth star (Jyeshtha)". */
  label?: string;
  body: string;
};

/** A named entry inside an answer; `label` may carry a familiar traditional name. */
export type GuideItem = {
  title: string;
  label?: string;
  body: string;
};

export type GuideTiming = {
  label: string;
  start: string;
  end: string;
};

export type GuideAnswer = {
  id: string;
  question: string;
  verdict: string;
  paragraphs: string[];
  items: GuideItem[];
  timing: GuideTiming[];
  tips: string[];
  /** Technical reasoning, shown only in the technical view. */
  basis: string[];
};

export type GuideCategory = {
  id: GuideCategoryId;
  title: string;
  overview: string;
  answers: GuideAnswer[];
};

/** Plain-language guide for non-specialist readers. */
export type InsightGuide = {
  headline: string;
  intro: string;
  readings: GuideReading[];
  categories: GuideCategory[];
  disclaimer: string;
};

export type InsightReport = {
  schema_version: typeof INSIGHT_SCHEMA_VERSION;
  product: ProductId;
  title: string;
  summary: string;
  tldr: InsightTldr;
  sources: InsightSource[];
  sections: InsightSection[];
  guidance: string[];
  cautions: string[];
  qualifications: string[];
  guide?: InsightGuide;
};

export type InsightUsage = {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
};

export type InsightMeta = {
  product: string;
  calculation_id: string | null;
  generated_at: string;
  interpret_version: string;
  payload_version: string;
  prompt_id: string;
  prompt_version: string;
  content_version: string;
  generation_mode: "deterministic" | "llm";
  requested_models: string[];
  served_model: string | null;
  freeai_id: string | null;
  usage: InsightUsage | null;
  cache_hit?: boolean;
};

export type InsightDocument = InsightReport & {
  meta: InsightMeta;
};

export type InsightNative = {
  name?: string;
  gender?: MatchingGender;
};

export type InsightRequest = CalculationRequest & {
  native?: InsightNative;
  product?: ProductId;
  period?: HoroscopePeriod;
  year?: number;
  bundle?: boolean;
};

export type HoroscopeInsightBundle = Record<HoroscopePeriod, InsightDocument>;

export type InsightBundle = {
  kundli: InsightDocument;
  career: InsightDocument;
  love: InsightDocument;
  business: InsightDocument;
  dasha_phal: InsightDocument;
  horoscope: HoroscopeInsightBundle;
};
