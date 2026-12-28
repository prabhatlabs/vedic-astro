import type { InsightDocument, InsightRequest } from "@vedic-astro/shared";

export type PolishStyle = "standard" | "simple" | "warm";
export type PolishLength = "short" | "standard" | "detailed";

export type PolishOptions = {
  style?: PolishStyle;
  length?: PolishLength;
  language?: string;
  focus?: string;
};

export type PolishRequestBody = {
  document: InsightDocument;
  options: PolishOptions;
};

export type AskRequestBody = InsightRequest & {
  question: string;
};

export type ChartAnswer = {
  answer: string;
  citations: string[];
  grounded: boolean;
  model: string;
  requested_models: string[];
  usage: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } | null;
  id: string | null;
};

export function buildPolishRequest(document: InsightDocument, options: PolishOptions = {}): PolishRequestBody {
  const cleaned: PolishOptions = {};
  if (options.style) cleaned.style = options.style;
  if (options.length) cleaned.length = options.length;
  if (options.language?.trim()) cleaned.language = options.language.trim();
  if (options.focus?.trim()) cleaned.focus = options.focus.trim();
  return { document, options: cleaned };
}

export function buildAskRequest(request: InsightRequest, question: string): AskRequestBody {
  return { ...request, bundle: true, question: question.trim() };
}
