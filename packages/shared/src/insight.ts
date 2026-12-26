import type { CalculationRequest } from "./chart.ts";
import type { HoroscopePeriod, MatchingGender } from "./catalog.ts";
import type { PRODUCTS } from "./constants.ts";
import { INSIGHT_SCHEMA_VERSION } from "./constants.ts";

export type ProductId = (typeof PRODUCTS)[number];

export type InsightConfidence = "low" | "moderate" | "high";

export type InsightItem = {
  topic: string;
  prediction: string;
  timing: string;
  supporting_facts: string[];
  confidence: InsightConfidence;
};

export type InsightReport = {
  schema_version: typeof INSIGHT_SCHEMA_VERSION;
  product: ProductId;
  title: string;
  summary: string;
  insights: InsightItem[];
  guidance: string[];
  cautions: string[];
  qualifications: string[];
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
  requested_models: string[];
  served_model: string;
  openrouter_id: string | null;
  usage: InsightUsage | null;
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
