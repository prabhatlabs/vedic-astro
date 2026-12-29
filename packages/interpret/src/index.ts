export { InterpretError } from "./errors.ts";
export { assertChartResult, buildInterpretPayload, serializeInterpretPayload } from "./payload.ts";
export type { InterpretPayload } from "./payload.ts";
export { buildProductPayload, serializeProductPayload } from "./facts.ts";
export type { ProductPayload, ProductRequest } from "./facts.ts";
export { loadInsightPrompt, buildUserMessage, SHARED_PARASHARI_PROMPT } from "./prompt.ts";
export { completeInsightJson, resolveModelConfig } from "./freeai.ts";
export type { ChatMessage, FreeAIConfig, FreeAIResult } from "./freeai.ts";
export { validateInsightReport, parseInsightJson, insightLooksLikeChartDump } from "./insight.ts";
export { lintInsightReport, collectProseStrings, collectNumbers, assertNoFactDrift } from "./qa.ts";
export type { ReportQaIssue } from "./qa.ts";
export { polishInsightReport, answerChartQuestion, reviewReportWithAi, buildPolishMessages } from "./ai.ts";
export type { ChatTurn, AiDeps, AiFetchImpl, ChartAnswer, PolishLength, PolishOptions, PolishStyle, PolishedInsight, AiReview } from "./ai.ts";
export { buildStructuredReport } from "./compose.ts";
export { LruCache, stableStringify } from "./cache.ts";
export { generateInsightReport, clearReportCache, reportCacheSize } from "./generate.ts";
export type { GeneratedInsight } from "./generate.ts";
export { generateKundliInsightBundle } from "./bundle.ts";
export type { KundliInsightBundleRequest } from "./bundle.ts";
export { buildReportMeta, renderInsightDocument, defaultReportFileName } from "./report.ts";
export { PRODUCTS, resolveProduct, PRODUCT_FOCUS } from "./products.ts";
export type { InsightDocument, InsightReport, InsightSection, ProductId } from "@vedic-astro/shared";
export {
  CONTENT_VERSION,
  DEFAULT_FALLBACK_MODEL,
  DEFAULT_PRIMARY_MODEL,
  INSIGHT_SCHEMA_VERSION,
  INTERPRET_PACKAGE_VERSION,
  PAYLOAD_VERSION,
  PROMPT_ID,
  PROMPT_VERSION,
} from "./versions.ts";
