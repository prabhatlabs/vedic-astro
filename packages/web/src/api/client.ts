import type {
  ApiErrorBody,
  CalculationRequest,
  ChartResult,
  InsightBundle,
  InsightDocument,
  InsightRequest,
} from "@vedic-astro/shared";
import { apiUrl } from "../backend.ts";
import { markInsightCacheHit, readCachedInsight, writeCachedInsight } from "./insightCache.ts";
import {
  buildAskRequest,
  buildPolishRequest,
  type AskConversation,
  type AskRequestBody,
  type ChartAnswer,
  type PolishOptions,
  type PolishRequestBody,
} from "./aiRequests.ts";

export { buildAskRequest, buildPolishRequest } from "./aiRequests.ts";
export type { AskRequestBody, ChartAnswer, PolishLength, PolishOptions, PolishRequestBody, PolishStyle } from "./aiRequests.ts";

const API_BASE = import.meta.env.VITE_API_BASE ?? "";

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (!value || typeof value !== "object") return false;
  const error = (value as { error?: unknown }).error;
  if (!error || typeof error !== "object") return false;
  const body = error as { code?: unknown; message?: unknown };
  return typeof body.code === "string" && typeof body.message === "string";
}

async function postJson<T>(path: string, body: CalculationRequest | InsightRequest | PolishRequestBody | AskRequestBody): Promise<T> {
  let response: Response;
  try {
    response = await fetch(apiUrl(path, API_BASE), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The request failed.";
    throw new ApiError("REQUEST_FAILED", message, 0);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("INVALID_JSON", "The server returned a non-JSON response.", response.status);
  }

  if (!response.ok) {
    if (isApiErrorBody(payload)) {
      throw new ApiError(payload.error.code, payload.error.message, response.status);
    }
    throw new ApiError("REQUEST_FAILED", `Request failed with status ${response.status}.`, response.status);
  }

  return payload as T;
}

export function fetchChart(request: CalculationRequest): Promise<ChartResult> {
  return postJson<ChartResult>("/v1/charts", request);
}

export async function fetchInsight(request: InsightRequest): Promise<InsightDocument> {
  const cached = readCachedInsight<InsightDocument>(request);
  if (cached) return markInsightCacheHit(cached);
  const response = await postJson<InsightDocument>("/v1/insights", request);
  writeCachedInsight(request, response);
  return response;
}

export async function fetchInsightBundle(request: InsightRequest): Promise<InsightBundle> {
  const bundleRequest: InsightRequest = { ...request, bundle: true };
  const cached = readCachedInsight<InsightBundle>(bundleRequest);
  if (cached) return markInsightCacheHit(cached);
  const response = await postJson<InsightBundle>("/v1/insights", bundleRequest);
  writeCachedInsight(bundleRequest, response);
  return response;
}

export function fetchAiPolish(document: InsightDocument, options: PolishOptions = {}): Promise<InsightDocument> {
  return postJson<InsightDocument>("/v1/insights/polish", buildPolishRequest(document, options));
}

export function fetchAiAnswer(request: InsightRequest, question: string, conversation?: AskConversation): Promise<ChartAnswer> {
  return postJson<ChartAnswer>("/v1/insights/ask", buildAskRequest(request, question, conversation));
}

export async function fetchAiAvailable(): Promise<boolean> {
  try {
    const response = await fetch(apiUrl("/v1/insights/ai-status", API_BASE));
    if (!response.ok) return false;
    return ((await response.json()) as { available?: unknown }).available === true;
  } catch {
    return false;
  }
}
