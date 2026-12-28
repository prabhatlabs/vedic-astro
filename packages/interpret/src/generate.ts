import { buildProductPayload, type ProductRequest } from "./facts.ts";
import { buildStructuredReport } from "./compose.ts";
import { LruCache, reportCacheKey } from "./cache.ts";
import { buildReportMeta, type ReportMeta } from "./report.ts";
import type { InsightReport } from "@vedic-astro/shared";

export type GeneratedInsight = {
  report: InsightReport;
  meta: ReportMeta;
};

const reportCache = new LruCache<GeneratedInsight>(128);

export function clearReportCache(): void {
  reportCache.clear();
}

export function reportCacheSize(): number {
  return reportCache.size;
}

export async function generateInsightReport(request: ProductRequest): Promise<GeneratedInsight> {
  const key = reportCacheKey(request);
  const cached = reportCache.get(key);
  if (cached) {
    return {
      report: structuredClone(cached.report),
      meta: { ...structuredClone(cached.meta), cache_hit: true },
    };
  }

  const payload = buildProductPayload(request);
  const report = buildStructuredReport(request, payload);
  const meta = buildReportMeta(payload, { cacheHit: false });
  const generated: GeneratedInsight = { report, meta };
  reportCache.set(key, generated);
  return {
    report: structuredClone(report),
    meta: structuredClone(meta),
  };
}
