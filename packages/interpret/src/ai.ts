import type { InsightDocument, InsightReport, InsightUsage } from "@vedic-astro/shared";
import { InterpretError } from "./errors.ts";
import { completeInsightJson, resolveModelConfig, type ChatMessage, type FreeAIConfig } from "./freeai.ts";
import { parseInsightJson, validateInsightReport } from "./insight.ts";
import { SHARED_PARASHARI_PROMPT } from "./prompt.ts";
import { assertNoFactDrift, collectNumbers, lintInsightReport, type ReportQaIssue } from "./qa.ts";
import { PROMPT_ID, PROMPT_VERSION } from "./versions.ts";

export type AiFetchImpl = NonNullable<FreeAIConfig["fetchImpl"]>;

export type AiDeps = {
  env?: Record<string, string | undefined>;
  fetchImpl?: AiFetchImpl;
};

export type PolishStyle = "standard" | "simple" | "warm";
export type PolishLength = "short" | "standard" | "detailed";

export type PolishOptions = {
  style?: PolishStyle;
  length?: PolishLength;
  /** Language name or code for prose fields, e.g. "en", "hi", "Hindi". */
  language?: string;
  /** Optional topic the rewrite should address first, using only existing content. */
  focus?: string;
};

export type PolishedInsight = InsightDocument;

export type ChartAnswer = {
  answer: string;
  citations: string[];
  grounded: boolean;
  model: string;
  requested_models: string[];
  usage: InsightUsage | null;
  id: string | null;
};

export type AiReview = {
  deterministic_issues: ReportQaIssue[];
  ai_issues: string[];
  model: string;
};

function configFromDeps(deps: AiDeps): FreeAIConfig {
  const resolved = resolveModelConfig(deps.env ?? {});
  return deps.fetchImpl ? { ...resolved, fetchImpl: deps.fetchImpl } : resolved;
}

function stripFences(raw: string): string {
  return raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
}

function parseJsonObject(raw: string, code: string): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFences(raw));
  } catch {
    throw new InterpretError(code, "AI response is not valid JSON");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new InterpretError(code, "AI response must be a JSON object");
  }
  return parsed as Record<string, unknown>;
}

const STYLE_GUIDANCE: Record<PolishStyle, string> = {
  standard: "Keep the current plain, neutral tone.",
  simple: "Use very simple everyday words and short sentences, suitable for a first-time reader.",
  warm: "Use a warm, encouraging tone while staying plain and non-alarmist.",
};

const LENGTH_GUIDANCE: Record<PolishLength, string> = {
  short: "Shorten prose noticeably: keep the TL;DR points to one short sentence each and trim paragraphs.",
  standard: "Keep roughly the same length as the original.",
  detailed: "Expand prose slightly with gentler explanation of the same points, without adding new claims.",
};

export function buildPolishMessages(report: InsightReport, options: PolishOptions = {}): ChatMessage[] {
  const language = options.language?.trim() || "en";
  const instructions = [
    SHARED_PARASHARI_PROMPT,
    "",
    "## Polish task",
    `- You are rewriting an existing deterministic report. Return JSON only, in exactly the same shape as the input.`,
    `- Keep the same sections in the same order with the same ids, kinds, and item counts. Keep sources in the same order and kinds.`,
    `- Do NOT change any structured data fields: planets graha/rashi/house/nakshatra/pada/dignity/retrograde; dashas lord/start/end/current; yogas rule_id/name/status/tone; doshas key/name/status; gemstones role/gemstone/how_to_wear/mantra; ascendant rashi/lord.`,
    `- Do not invent or alter any number, date, planet, sign, or gemstone. Every number in your output must already appear in the input.`,
    `- Style: ${STYLE_GUIDANCE[options.style ?? "standard"]}`,
    `- Length: ${LENGTH_GUIDANCE[options.length ?? "standard"]}`,
    language === "en"
      ? `- Language: English (plain everyday English as in the shared prompt).`
      : `- Language: translate all prose fields (title, summary, tldr, guidance, cautions, qualifications, paragraphs, subsection bodies, planet/dasha readings, yoga effects, gemstone rationale and note) into ${language}. Keep structured data fields, ids, names of gems/stars/plants where they are proper nouns, and all numbers unchanged. Keep mantra and how_to_wear unchanged.`,
    options.focus?.trim()
      ? `- Focus: the reader cares about "${options.focus.trim()}". Address it first in the TL;DR headline and first TL;DR point, using only content already in the input. Do not add advice that is not already implied by the original text.`
      : `- No special focus.`,
  ];
  return [
    { role: "system", content: instructions.join("\n") },
    { role: "user", content: `Rewrite this report JSON. Return JSON only.\n\n${JSON.stringify(report)}` },
  ];
}

/**
 * Phase 1 + 3: optional AI polish of a deterministic report (style, length,
 * language, focus). Falls back are the caller's job: any thrown error means
 * "show the deterministic report". Fact drift and (for English) QA lint
 * failures are rejected here.
 */
export async function polishInsightReport(
  document: InsightDocument,
  options: PolishOptions = {},
  deps: AiDeps = {},
): Promise<PolishedInsight> {
  const original = validateInsightReport(document, document.product);
  const config = configFromDeps(deps);
  const result = await completeInsightJson(buildPolishMessages(original, options), config);
  const polished = parseInsightJson(result.content, original.product);
  assertNoFactDrift(original, polished);

  const language = options.language?.trim() || "en";
  if (language === "en" || language.toLowerCase().startsWith("eng")) {
    const issues = lintInsightReport(polished);
    if (issues.length > 0) {
      throw new InterpretError("AI_QA_FAILED", `AI rewrite failed QA: ${issues[0]?.message ?? "unknown issue"}`);
    }
  }

  return {
    ...polished,
    meta: {
      ...document.meta,
      generated_at: new Date().toISOString(),
      prompt_id: PROMPT_ID,
      prompt_version: PROMPT_VERSION,
      generation_mode: "llm",
      requested_models: result.requestedModels,
      served_model: result.model,
      freeai_id: result.rawId,
      usage: result.usage,
      cache_hit: false,
    },
  };
}

function documentContextLines(document: InsightDocument): { lines: string[]; citations: Set<string> } {
  const lines: string[] = [];
  const citations = new Set<string>();
  const report: InsightReport = document;
  lines.push(`Report: ${report.title}`);
  citations.add(report.title);
  lines.push(`Summary: ${report.summary}`);
  lines.push(`TL;DR headline: ${report.tldr.headline}`);
  for (const pointItem of report.tldr.points) {
    lines.push(`TL;DR ${pointItem.topic}: ${pointItem.body}`);
    citations.add(pointItem.topic);
  }
  for (const section of report.sections) {
    citations.add(section.title);
    lines.push(`Section "${section.title}":`);
    if (section.kind === "overview") lines.push(...section.paragraphs);
    else if (section.kind === "ascendant") for (const item of section.subsections) lines.push(`${item.title}: ${item.body}`);
    else if (section.kind === "planets") for (const item of section.items) lines.push(`${item.graha}: ${item.reading}`);
    else if (section.kind === "dashas") for (const item of section.items) lines.push(`${item.lord} life phase: ${item.reading}`);
    else if (section.kind === "yogas") for (const item of section.items) lines.push(`${item.name}: ${item.effect}`);
    else if (section.kind === "doshas") for (const item of section.items) lines.push(`${item.name}: ${item.reading}`);
    else if (section.kind === "gemstones") for (const item of section.items) lines.push(`${item.title}: ${item.rationale} ${item.note}`);
    else if (section.kind === "paragraphs") for (const item of section.items) lines.push(`${item.heading ?? ""} ${item.body}`.trim());
    else if (section.kind === "subsections") for (const item of section.items) lines.push(`${item.title}: ${item.body}`);
    else if (section.kind === "facts") for (const item of section.items) lines.push(`${item.label}: ${item.value}`);
  }
  lines.push(`Guidance: ${report.guidance.join(" ")}`);
  lines.push(`Cautions: ${report.cautions.join(" ")}`);
  return { lines, citations };
}

/**
 * Phase 2: grounded follow-up Q&A over already-generated reports. The model
 * may only use the supplied context; citations are filtered to known
 * titles/topics and new numbers are rejected.
 */
export async function answerChartQuestion(
  input: { documents: InsightDocument[]; question: string },
  deps: AiDeps = {},
): Promise<ChartAnswer> {
  const question = input.question.trim();
  if (!question) throw new InterpretError("MISSING_QUESTION", "question is required");
  if (input.documents.length === 0) throw new InterpretError("MISSING_CHART", "at least one report document is required");

  const contextParts: string[] = [];
  const knownCitations = new Set<string>();
  for (const document of input.documents) {
    const { lines, citations } = documentContextLines(document);
    contextParts.push(...lines);
    for (const citation of citations) knownCitations.add(citation);
  }
  const contextText = contextParts.join("\n");
  const allowedNumbers = collectNumbers(contextText);

  const config = configFromDeps(deps);
  const messages: ChatMessage[] = [
    {
      role: "system",
      content: [
        "You answer questions about a person's Vedic astrology readings using ONLY the context supplied by the user.",
        "Answer in plain everyday English. Do not add planets, signs, dates, scores, or advice that are not in the context.",
        "Never give medical, financial, legal, or relationship directives; describe traditional indications and suggest professional advice where relevant.",
        'If the context does not answer the question, say grounded=false and answer: "This is not indicated in the calculated readings provided."',
        'Return JSON only: {"answer": string, "citations": string[], "grounded": boolean}.',
        "Citations must be copied exactly from the context headings/titles given in the user message.",
        "Do not introduce any number that does not appear in the context.",
      ].join("\n"),
    },
    {
      role: "user",
      content: `Question: ${question}\n\nContext:\n${contextText}\n\nAllowed citation titles/topics:\n${[...knownCitations].join("\n")}\n\nReturn JSON only.`,
    },
  ];

  const result = await completeInsightJson(messages, config);
  const parsed = parseJsonObject(result.content, "FREEAI_INVALID_JSON");
  const answer = typeof parsed.answer === "string" ? parsed.answer.trim() : "";
  if (!answer) throw new InterpretError("EMPTY_COMPLETION", "AI answer was empty");
  for (const token of collectNumbers(answer)) {
    if (!allowedNumbers.has(token)) {
      throw new InterpretError("AI_FACT_DRIFT", `AI answer introduced number ${token} that is not in the readings`);
    }
  }
  const rawCitations = Array.isArray(parsed.citations) ? parsed.citations.filter((item): item is string => typeof item === "string") : [];
  const citations = [...new Set(rawCitations.map((item) => item.trim()).filter((item) => knownCitations.has(item)))];
  const grounded = parsed.grounded === true && citations.length > 0;

  return {
    answer,
    citations,
    grounded,
    model: result.model,
    requested_models: result.requestedModels,
    usage: result.usage,
    id: result.rawId,
  };
}

/** Phase 0 (optional): AI review on top of the deterministic lint. */
export async function reviewReportWithAi(document: InsightDocument, deps: AiDeps = {}): Promise<AiReview> {
  const report = validateInsightReport(document, document.product);
  const deterministic = lintInsightReport(report);
  const config = configFromDeps(deps);
  const messages: ChatMessage[] = [
    {
      role: "system",
      content:
        'You are a strict QA reviewer for astrology reports. Flag only: technical jargon in prose, contradictions, invented facts, medical/financial/legal certainty. Return JSON only: {"issues": string[]}.',
    },
    {
      role: "user",
      content: `Review this report JSON. Deterministic lint already found: ${JSON.stringify(deterministic)}\n\n${JSON.stringify(report)}`,
    },
  ];
  const result = await completeInsightJson(messages, config);
  const parsed = parseJsonObject(result.content, "FREEAI_INVALID_JSON");
  const rawIssues = Array.isArray(parsed.issues) ? parsed.issues : [];
  const aiIssues = rawIssues
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object" && "message" in item && typeof item.message === "string") return item.message.trim();
      return "";
    })
    .filter((item) => item.length > 0);
  return { deterministic_issues: deterministic, ai_issues: aiIssues, model: result.model };
}
