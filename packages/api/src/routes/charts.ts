import { Hono } from "hono";
import { createChartController } from "../controllers/chartController.ts";
import type { ApiEnv } from "../env.ts";

export function chartRoutes(ensureEngine: () => Promise<void>) {
  const router = new Hono<ApiEnv>();
  const controller = createChartController(ensureEngine);
  router.post("/", (c) => controller.create(c));
  return router;
}
