import { calculateChart } from "@vedic-astro/engine/worker";
import type { Context } from "hono";
import type { ApiEnv } from "../env.ts";
import { mapApiError } from "../http/errors.ts";
import { parseCalculationRequest, readJsonBody } from "../http/request.ts";

export function createChartController(ensureEngine: () => Promise<void>) {
  return {
    async create(c: Context<ApiEnv>) {
      try {
        await ensureEngine();
        const result = calculateChart(parseCalculationRequest(await readJsonBody(c.req.raw)));
        return c.json(result);
      } catch (error) {
        const mapped = mapApiError(error, "Chart calculation failed");
        return c.json(mapped.body, mapped.status);
      }
    },
  };
}
