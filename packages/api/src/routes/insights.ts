import { Hono } from "hono";
import { createInsightController } from "../controllers/insightController.ts";
import type { ApiEnv, ApiOptions } from "../env.ts";

export function insightRoutes(ensureEngine: () => Promise<void>, options: ApiOptions = {}) {
  const router = new Hono<ApiEnv>();
  const controller = createInsightController(ensureEngine, options);
  router.post("/", (c) => controller.create(c));
  return router;
}
