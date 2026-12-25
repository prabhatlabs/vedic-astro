import { InterpretError } from "./errors.ts";
import { buildProductPayload, serializeProductPayload, type ProductRequest } from "./facts.ts";
import { insightLooksLikeChartDump, parseInsightJson, type InsightReport } from "./insight.ts";
import { completeInsightJson, type OpenRouterConfig } from "./openrouter.ts";
import { buildUserMessage, loadInsightPrompt } from "./prompt.ts";
import { buildReportMeta, type ReportMeta } from "./report.ts";

export type GeneratedInsight = {
  report: InsightReport;
  meta: ReportMeta;
};

export async function generateInsightReport(
  request: ProductRequest,
  config: OpenRouterConfig,
): Promise<GeneratedInsight> {
  const payload = buildProductPayload(request);
  const payloadJson = serializeProductPayload(payload);
  const prompt = await loadInsightPrompt(request.product);
  const messages = [
    { role: "system" as const, content: prompt.text },
    { role: "user" as const, content: buildUserMessage(request.product, payloadJson) },
  ];

  let completion = await completeInsightJson(messages, config);
  let report: InsightReport;
  try {
    report = parseInsightJson(completion.content, request.product);
  } catch {
    completion = await completeInsightJson(messages, config);
    report = parseInsightJson(completion.content, request.product);
  }

  if (insightLooksLikeChartDump(report)) {
    throw new InterpretError("CHART_DUMP", "Model restated raw chart fields instead of insights");
  }

  return {
    report,
    meta: buildReportMeta(payload, completion),
  };
}
