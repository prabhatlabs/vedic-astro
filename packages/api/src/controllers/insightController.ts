import { calculateChart } from "@vedic-astro/engine/worker";
import { generateInsightReport, resolveModelConfig } from "@vedic-astro/interpret";
import type { InsightDocument } from "@vedic-astro/shared";
import type { Context } from "hono";
import type { ApiEnv, ApiOptions } from "../env.ts";
import { mapApiError } from "../http/errors.ts";
import { parseCalculationRequest, readJsonBody } from "../http/request.ts";

export function createInsightController(ensureEngine: () => Promise<void>, options: ApiOptions = {}) {
  return {
    async create(c: Context<ApiEnv>) {
      try {
        await ensureEngine();
        const chart = calculateChart(parseCalculationRequest(await readJsonBody(c.req.raw)));
        const models = resolveModelConfig(c.env ?? {});
        const generated = await generateInsightReport(
          { product: "kundli", chart },
          {
            ...models,
            ...(options.fetchImpl ? { fetchImpl: options.fetchImpl } : {}),
          },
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
