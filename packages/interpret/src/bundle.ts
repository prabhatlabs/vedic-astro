import {
  type ChartResult,
  type HoroscopePeriod,
  type InsightBundle,
  type InsightDocument,
  type MatchingGender,
} from "@vedic-astro/shared";
import { generateInsightReport } from "./generate.ts";
import type { OpenRouterConfig } from "./openrouter.ts";

export type KundliInsightBundleRequest = {
  chart: ChartResult;
  name?: string;
  gender?: MatchingGender;
  year?: number;
};

async function generateDocument(
  request: KundliInsightBundleRequest,
  product: "kundli" | "career" | "love" | "business" | "dasha_phal" | "horoscope",
  config: OpenRouterConfig,
  period?: HoroscopePeriod,
): Promise<InsightDocument> {
  const generated = await generateInsightReport(
    {
      product,
      chart: request.chart,
      evaluation_utc: request.chart.transits?.evaluation_utc ?? request.chart.dashas.evaluation_at,
      ...(period ? { period } : {}),
      ...(period === "yearly" && request.year !== undefined ? { year: request.year } : {}),
      ...(request.name ? { name: request.name } : {}),
      ...(request.gender ? { gender: request.gender } : {}),
    },
    config,
  );
  return { ...generated.report, meta: generated.meta };
}

export async function generateKundliInsightBundle(
  request: KundliInsightBundleRequest,
  config: OpenRouterConfig,
): Promise<InsightBundle> {
  const kundli = await generateDocument(request, "kundli", config);
  const career = await generateDocument(request, "career", config);
  const love = await generateDocument(request, "love", config);
  const business = await generateDocument(request, "business", config);
  const dasha_phal = await generateDocument(request, "dasha_phal", config);
  const daily = await generateDocument(request, "horoscope", config, "daily");
  const weekly = await generateDocument(request, "horoscope", config, "weekly");
  const monthly = await generateDocument(request, "horoscope", config, "monthly");
  const yearly = await generateDocument(request, "horoscope", config, "yearly");

  return {
    kundli,
    career,
    love,
    business,
    dasha_phal,
    horoscope: { daily, weekly, monthly, yearly },
  };
}
