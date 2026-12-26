import { calculateChart } from "@vedic-astro/engine/worker";
import { generateInsightReport, generateKundliInsightBundle, resolveModelConfig } from "@vedic-astro/interpret";
import type { InsightDocument } from "@vedic-astro/shared";
import type { Context } from "hono";
import type { ApiEnv, ApiOptions } from "../env.ts";
import { mapApiError } from "../http/errors.ts";
import { parseInsightRequest, readJsonBody } from "../http/request.ts";

export function createInsightController(ensureEngine: () => Promise<void>, options: ApiOptions = {}) {
  return {
    async create(c: Context<ApiEnv>) {
      try {
        await ensureEngine();
        const insightRequest = parseInsightRequest(await readJsonBody(c.req.raw));
        const chart = calculateChart(insightRequest);
        const models = resolveModelConfig(c.env ?? {});
        const config = {
          ...models,
          ...(options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}),
        };

        if (insightRequest.bundle) {
          const year =
            insightRequest.year ??
            (insightRequest.evaluation ? Number(insightRequest.evaluation.date.slice(0, 4)) : undefined);
          const bundle = await generateKundliInsightBundle(
            {
              chart,
              ...(insightRequest.native?.name ? { name: insightRequest.native.name } : {}),
              ...(insightRequest.native?.gender ? { gender: insightRequest.native.gender } : {}),
              ...(year !== undefined && Number.isInteger(year) ? { year } : {}),
            },
            config,
          );
          return c.json(bundle);
        }

        const product = insightRequest.product ?? "kundli";
        const generated = await generateInsightReport(
          {
            product,
            chart,
            evaluation_utc: chart.transits?.evaluation_utc ?? chart.dashas.evaluation_at,
            ...(product === "horoscope" ? { period: insightRequest.period ?? "daily" } : {}),
            ...(insightRequest.year !== undefined ? { year: insightRequest.year } : {}),
            ...(insightRequest.native?.name ? { name: insightRequest.native.name } : {}),
            ...(insightRequest.native?.gender ? { gender: insightRequest.native.gender } : {}),
          },
          config,
        );
        const document: InsightDocument = { ...generated.report, meta: generated.meta };
        return c.json(document);
      } catch (error) {
        const mapped = mapApiError(error, "Insight generation failed");
        return c.json(mapped.body, mapped.status);
      }
    },
  };
}
