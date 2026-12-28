import type { InsightMeta, InsightReport } from "@vedic-astro/shared";
import type { ProductPayload } from "./facts.ts";
import { CONTENT_VERSION, INTERPRET_PACKAGE_VERSION, PROMPT_ID, PROMPT_VERSION } from "./versions.ts";

export type ReportMeta = InsightMeta;

export type ReportMetaOptions = {
  generatedAt?: string;
  cacheHit?: boolean;
};

export function buildReportMeta(payload: ProductPayload, options: ReportMetaOptions = {}): ReportMeta {
  return {
    product: payload.product,
    calculation_id: payload.natal?.calculation_id ?? null,
    generated_at: options.generatedAt ?? new Date().toISOString(),
    interpret_version: INTERPRET_PACKAGE_VERSION,
    payload_version: payload.payload_version,
    prompt_id: PROMPT_ID,
    prompt_version: PROMPT_VERSION,
    content_version: CONTENT_VERSION,
    generation_mode: "deterministic",
    requested_models: [],
    served_model: null,
    freeai_id: null,
    usage: null,
    cache_hit: options.cacheHit ?? false,
  };
}

export function renderInsightDocument(report: InsightReport, meta: ReportMeta): string {
  return `${JSON.stringify({ ...report, meta }, null, 2)}\n`;
}

export function defaultReportFileName(payload: ProductPayload, generatedAt: string): string {
  const stamp = generatedAt.replaceAll(":", "").replaceAll(".", "");
  const birth = payload.natal?.birth_input.local_datetime.replaceAll(":", "").replace("T", "-") ?? "day";
  return `insight-${payload.product}-${birth}-${stamp}.json`;
}
