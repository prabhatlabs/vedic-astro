import { EngineError } from "@vedic-astro/engine/worker";
import type { CalculationRequest } from "@vedic-astro/shared";

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new EngineError("INVALID_JSON", "Request body must be valid JSON");
  }
}

export function parseCalculationRequest(body: unknown): CalculationRequest {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new EngineError("INVALID_REQUEST", "Request body must be a JSON object");
  }

  const request = body as Record<string, unknown>;
  if (!request.birth || typeof request.birth !== "object" || Array.isArray(request.birth)) {
    throw new EngineError("INVALID_BIRTH", "birth is required");
  }

  return request as CalculationRequest;
}
