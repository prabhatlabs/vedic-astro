import { Hono } from "hono";
import { healthController } from "../controllers/healthController.ts";
import type { ApiEnv } from "../env.ts";

export function healthRoutes() {
  const router = new Hono<ApiEnv>();
  router.get("/health", healthController);
  return router;
}
