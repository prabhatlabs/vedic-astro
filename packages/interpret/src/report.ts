import type { InsightMeta, InsightReport } from "@vedic-astro/shared";
import type { ProductPayload } from "./facts.ts";
import type { OpenRouterResult } from "./openrouter.ts";
import { INTERPRET_PACKAGE_VERSION, PROMPT_ID, PROMPT_VERSION } from "./versions.ts";

export type ReportMeta = InsightMeta;

export function buildReportMeta(
  payload: ProductPayload,
  completion: OpenRouterResult,
  generatedAt = new Date().toISOString(),
): ReportMeta {
  return {
    product: payload.product,
    calculation_id: payload.natal?.calculation_id ?? null,
    generated_at: generatedAt,
    interpret_version: INTERPRET_PACKAGE_VERSION,
    payload_version: payload.payload_version,
    prompt_id: PROMPT_ID,
    prompt_version: PROMPT_VERSION,
    requested_models: completion.requestedModels,
    served_model: completion.model,
    openrouter_id: completion.rawId,
    usage: completion.usage,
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
