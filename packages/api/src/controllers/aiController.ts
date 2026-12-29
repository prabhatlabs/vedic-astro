import { calculateChart } from "@vedic-astro/engine/worker";
import {
  InterpretError,
  answerChartQuestion,
  generateKundliInsightBundle,
  polishInsightReport,
  type AiDeps,
  type ChatTurn,
  type PolishLength,
  type PolishOptions,
  type PolishStyle,
} from "@vedic-astro/interpret";
import type { InsightDocument } from "@vedic-astro/shared";
import type { Context } from "hono";
import type { ApiEnv, ApiOptions } from "../env.ts";
import { mapApiError } from "../http/errors.ts";
import { parseInsightRequest, readJsonBody } from "../http/request.ts";

const POLISH_STYLES: readonly PolishStyle[] = ["standard", "simple", "warm"];
const POLISH_LENGTHS: readonly PolishLength[] = ["short", "standard", "detailed"];

function depsFromContext(c: Context<ApiEnv>, options: ApiOptions): AiDeps {
  const env: Record<string, string | undefined> = {
    FREEAI_API_KEY: c.env?.FREEAI_API_KEY,
    LLM_MODEL: c.env?.LLM_MODEL,
    LLM_FALLBACK_MODEL: c.env?.LLM_FALLBACK_MODEL,
  };
  return options.fetchImpl ? { env, fetchImpl: options.fetchImpl } : { env };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parsePolishOptions(value: unknown): PolishOptions {
  if (value === undefined) return {};
  if (!isRecord(value)) throw new InterpretError("INVALID_INSIGHT", "options must be an object");
  const options: PolishOptions = {};
  if (value.style !== undefined) {
    if (typeof value.style !== "string" || !(POLISH_STYLES as readonly string[]).includes(value.style)) {
      throw new InterpretError("INVALID_INSIGHT", "options.style must be standard, simple, or warm");
    }
    options.style = value.style as PolishStyle;
  }
  if (value.length !== undefined) {
    if (typeof value.length !== "string" || !(POLISH_LENGTHS as readonly string[]).includes(value.length)) {
      throw new InterpretError("INVALID_INSIGHT", "options.length must be short, standard, or detailed");
    }
    options.length = value.length as PolishLength;
  }
  if (value.language !== undefined) {
    if (typeof value.language !== "string" || !value.language.trim() || value.language.trim().length > 40) {
      throw new InterpretError("INVALID_INSIGHT", "options.language must be a short string");
    }
    options.language = value.language.trim();
  }
  if (value.focus !== undefined) {
    if (typeof value.focus !== "string" || value.focus.trim().length > 200) {
      throw new InterpretError("INVALID_INSIGHT", "options.focus must be a string up to 200 characters");
    }
    if (value.focus.trim()) options.focus = value.focus.trim();
  }
  return options;
}

const MAX_HISTORY = 4;

function invalid(message: string): never {
  throw new InterpretError("INVALID_REQUEST", message);
}

function boundedText(value: unknown, field: string, max: number): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    invalid(`${field} must be a string up to ${max} characters`);
  }
  return value.trim();
}

function parseConversation(body: Record<string, unknown>): { context?: string; history?: ChatTurn[] } {
  const result: { context?: string; history?: ChatTurn[] } = {};
  if (body.context !== undefined) result.context = boundedText(body.context, "context", 300);
  if (body.history !== undefined) {
    if (!Array.isArray(body.history) || body.history.length > MAX_HISTORY) invalid(`history must be a list of up to ${MAX_HISTORY} turns`);
    result.history = body.history.map((turn: unknown) => {
      if (!isRecord(turn)) invalid("history turns must be objects");
      return { question: boundedText(turn.question, "history.question", 500), answer: boundedText(turn.answer, "history.answer", 2000) };
    });
  }
  return result;
}

export function createAiController(ensureEngine: () => Promise<void>, options: ApiOptions = {}) {
  return {
    status(c: Context<ApiEnv>) {
      return c.json({ available: Boolean(c.env?.FREEAI_API_KEY?.trim()) });
    },

    async polish(c: Context<ApiEnv>) {
      try {
        const body = await readJsonBody(c.req.raw);
        if (!isRecord(body) || !("document" in body)) {
          throw new InterpretError("INVALID_INSIGHT", "document is required");
        }
        const parsedOptions = parsePolishOptions(body.options);
        const polished = await polishInsightReport(
          body.document as InsightDocument,
          parsedOptions,
          depsFromContext(c, options),
        );
        return c.json(polished);
      } catch (error) {
        const mapped = mapApiError(error, "AI polish failed");
        return c.json(mapped.body, mapped.status);
      }
    },

    async ask(c: Context<ApiEnv>) {
      try {
        await ensureEngine();
        const body = await readJsonBody(c.req.raw);
        if (!isRecord(body)) throw new InterpretError("INVALID_REQUEST", "Request body must be a JSON object");
        const question = typeof body.question === "string" ? body.question.trim() : "";
        if (!question || question.length > 500) {
          throw new InterpretError("MISSING_QUESTION", "question is required (up to 500 characters)");
        }
        const conversation = parseConversation(body);
        const insightRequest = parseInsightRequest(body);
        const chart = calculateChart(insightRequest);
        const year =
          insightRequest.year ??
          (insightRequest.evaluation ? Number(insightRequest.evaluation.date.slice(0, 4)) : undefined);
        const bundle = await generateKundliInsightBundle({
          chart,
          ...(insightRequest.native?.name ? { name: insightRequest.native.name } : {}),
          ...(insightRequest.native?.gender ? { gender: insightRequest.native.gender } : {}),
          ...(year !== undefined && Number.isInteger(year) ? { year } : {}),
        });
        const documents = [
          bundle.kundli,
          bundle.career,
          bundle.love,
          bundle.business,
          bundle.dasha_phal,
          ...Object.values(bundle.horoscope),
        ];
        const answer = await answerChartQuestion({ documents, question, ...conversation }, depsFromContext(c, options));
        return c.json(answer);
      } catch (error) {
        const mapped = mapApiError(error, "AI question failed");
        return c.json(mapped.body, mapped.status);
      }
    },
  };
}
