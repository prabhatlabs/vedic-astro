import type { HealthResponse } from "@vedic-astro/shared";
import type { Context } from "hono";
import type { ApiEnv } from "../env.ts";

export function healthController(c: Context<ApiEnv>) {
  return c.json({ ok: true, service: "vedic-astro-api" } satisfies HealthResponse);
}
