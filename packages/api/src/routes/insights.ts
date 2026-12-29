import { Hono } from "hono";
import { createAiController } from "../controllers/aiController.ts";
import { createInsightController } from "../controllers/insightController.ts";
import type { ApiEnv, ApiOptions } from "../env.ts";

export function insightRoutes(ensureEngine: () => Promise<void>, options: ApiOptions = {}) {
  const router = new Hono<ApiEnv>();
  const controller = createInsightController(ensureEngine, options);
  const aiController = createAiController(ensureEngine, options);
  router.post("/", (c) => controller.create(c));
  router.get("/ai-status", (c) => aiController.status(c));
  router.post("/polish", (c) => aiController.polish(c));
  router.post("/ask", (c) => aiController.ask(c));
  return router;
}
