import { InterpretError } from "./errors.ts";
import type { ProductId } from "./products.ts";
import { INSIGHT_SCHEMA_VERSION } from "./versions.ts";

export type InsightItem = {
  topic: string;
  prediction: string;
  timing: string;
  supporting_facts: string[];
  confidence: "low" | "moderate" | "high";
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function asStringArray(value: unknown, field: string): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || !item.trim())) {
    throw new InterpretError("INVALID_INSIGHT", `${field} must be an array of non-empty strings`);
  }
  return value.map((item) => item.trim());
}

export function parseInsightJson(raw: string, product: ProductId): InsightReport {
  const trimmed = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new InterpretError("INVALID_INSIGHT", "Model output is not valid JSON");
  }
  if (!isRecord(parsed)) {
    throw new InterpretError("INVALID_INSIGHT", "Insight JSON must be an object");
  }

  const insightsRaw = parsed.insights;
  if (!Array.isArray(insightsRaw) || insightsRaw.length === 0) {
    throw new InterpretError("INVALID_INSIGHT", "insights must be a non-empty array");
  }

  const insights: InsightItem[] = insightsRaw.map((item, index) => {
    if (!isRecord(item)) {
      throw new InterpretError("INVALID_INSIGHT", `insights[${index}] must be an object`);
    }
    const confidence = item.confidence;
    if (confidence !== "low" && confidence !== "moderate" && confidence !== "high") {
      throw new InterpretError("INVALID_INSIGHT", `insights[${index}].confidence is invalid`);
    }
    if (typeof item.topic !== "string" || typeof item.prediction !== "string" || typeof item.timing !== "string") {
      throw new InterpretError("INVALID_INSIGHT", `insights[${index}] is missing text fields`);
    }
    const supportingFacts = asStringArray(item.supporting_facts, `insights[${index}].supporting_facts`);
    if (supportingFacts.length === 0) {
      throw new InterpretError("INVALID_INSIGHT", `insights[${index}].supporting_facts must not be empty`);
    }
    return {
      topic: item.topic.trim(),
      prediction: item.prediction.trim(),
      timing: item.timing.trim(),
      supporting_facts: supportingFacts,
      confidence,
    };
  });

  if (typeof parsed.title !== "string" || typeof parsed.summary !== "string") {
    throw new InterpretError("INVALID_INSIGHT", "title and summary are required");
  }

  return {
    schema_version: INSIGHT_SCHEMA_VERSION,
    product,
    title: parsed.title.trim(),
    summary: parsed.summary.trim(),
    insights,
    guidance: asStringArray(parsed.guidance, "guidance"),
    cautions: asStringArray(parsed.cautions, "cautions"),
    qualifications: asStringArray(parsed.qualifications, "qualifications"),
  };
}

export function insightLooksLikeChartDump(report: InsightReport): boolean {
  const blob = JSON.stringify(report).toLowerCase();
  return blob.includes("calculation_id") || blob.includes("degree_split") || blob.includes("julian_day");
}
