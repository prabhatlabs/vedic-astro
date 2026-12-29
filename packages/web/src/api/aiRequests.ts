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

export type ChatTurn = { question: string; answer: string };

export type AskConversation = { context?: string; history?: ChatTurn[] };

export type AskRequestBody = InsightRequest & AskConversation & {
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

export function buildAskRequest(request: InsightRequest, question: string, conversation: AskConversation = {}): AskRequestBody {
  const context = conversation.context?.trim().slice(0, 300);
  const history = (conversation.history ?? []).slice(-4).map((turn) => ({
    question: turn.question.slice(0, 500),
    answer: turn.answer.slice(0, 2000),
  }));
  return {
    ...request,
    bundle: true,
    question: question.trim(),
    ...(context ? { context } : {}),
    ...(history.length ? { history } : {}),
  };
}
