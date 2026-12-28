import { calculateChart } from "@vedic-astro/engine/worker";
import {
  CONTENT_VERSION,
  INSIGHT_SCHEMA_VERSION,
  INTERPRET_PACKAGE_VERSION,
  LruCache,
  PAYLOAD_VERSION,
  PROMPT_VERSION,
  generateInsightReport,
  generateKundliInsightBundle,
  stableStringify,
} from "@vedic-astro/interpret";
import type { InsightBundle, InsightDocument, InsightRequest } from "@vedic-astro/shared";
import type { Context } from "hono";
import type { ApiEnv, ApiOptions } from "../env.ts";
import { mapApiError } from "../http/errors.ts";
import { parseInsightRequest, readJsonBody } from "../http/request.ts";

type CachedInsightResponse = InsightDocument | InsightBundle;

function cacheKeyForRequest(request: InsightRequest): string {
  const normalized: InsightRequest = request.evaluation
    ? {
        ...request,
        evaluation: {
          ...request.evaluation,
          time: /^(\d{2}:\d{2})/.exec(request.evaluation.time)?.[1] ?? request.evaluation.time,
        },
      }
    : request;
  return stableStringify({
    schema_version: INSIGHT_SCHEMA_VERSION,
    interpret_version: INTERPRET_PACKAGE_VERSION,
    payload_version: PAYLOAD_VERSION,
    prompt_version: PROMPT_VERSION,
    content_version: CONTENT_VERSION,
    request: normalized,
  });
}

function markCacheHit(response: CachedInsightResponse): CachedInsightResponse {
  const clone = structuredClone(response);
  const mark = (document: InsightDocument) => {
    document.meta.cache_hit = true;
  };
  if ("schema_version" in clone) {
    mark(clone);
  } else {
    mark(clone.kundli);
    mark(clone.career);
    mark(clone.love);
    mark(clone.business);
    mark(clone.dasha_phal);
    mark(clone.horoscope.daily);
    mark(clone.horoscope.weekly);
    mark(clone.horoscope.monthly);
    mark(clone.horoscope.yearly);
  }
  return clone;
}

export function createInsightController(ensureEngine: () => Promise<void>, options: ApiOptions = {}) {
  const cache = new LruCache<CachedInsightResponse>(options.cacheSize ?? 128);

  return {
    async create(c: Context<ApiEnv>) {
      try {
        await ensureEngine();
        const insightRequest = parseInsightRequest(await readJsonBody(c.req.raw));
        const cacheKey = cacheKeyForRequest(insightRequest);
        const cached = cache.get(cacheKey);
        if (cached) {
          return c.json(markCacheHit(cached));
        }

        const chart = calculateChart(insightRequest);
        let response: CachedInsightResponse;

        if (insightRequest.bundle) {
          const year =
            insightRequest.year ??
            (insightRequest.evaluation ? Number(insightRequest.evaluation.date.slice(0, 4)) : undefined);
          response = await generateKundliInsightBundle({
            chart,
            ...(insightRequest.native?.name ? { name: insightRequest.native.name } : {}),
            ...(insightRequest.native?.gender ? { gender: insightRequest.native.gender } : {}),
            ...(year !== undefined && Number.isInteger(year) ? { year } : {}),
          });
        } else {
          const product = insightRequest.product ?? "kundli";
          const generated = await generateInsightReport({
            product,
            chart,
            evaluation_utc: chart.transits?.evaluation_utc ?? chart.dashas.evaluation_at,
            ...(product === "horoscope" ? { period: insightRequest.period ?? "daily" } : {}),
            ...(insightRequest.year !== undefined ? { year: insightRequest.year } : {}),
            ...(insightRequest.native?.name ? { name: insightRequest.native.name } : {}),
            ...(insightRequest.native?.gender ? { gender: insightRequest.native.gender } : {}),
          });
          response = { ...generated.report, meta: generated.meta };
        }

        cache.set(cacheKey, structuredClone(response));
        return c.json(response);
      } catch (error) {
        const mapped = mapApiError(error, "Insight generation failed");
        return c.json(mapped.body, mapped.status);
      }
    },
  };
}
