import { Hono } from "hono";
import { cors } from "hono/cors";
import type { ApiEnv, ApiOptions } from "./env.ts";
import { chartRoutes } from "./routes/charts.ts";
import { healthRoutes } from "./routes/health.ts";
import { insightRoutes } from "./routes/insights.ts";

export function createApi(initEngine: () => Promise<void>, options: ApiOptions = {}) {
  const app = new Hono<ApiEnv>();
  let ready: Promise<void> | undefined;

  const ensureEngine = () => {
    ready ??= initEngine();
    return ready;
  };

  app.use("*", cors());
  app.route("/", healthRoutes());
  app.route("/v1/charts", chartRoutes(ensureEngine));
  app.route("/v1/insights", insightRoutes(ensureEngine, options));

  return app;
}
