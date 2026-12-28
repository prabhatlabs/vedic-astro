import {
  type ChartResult,
  type HoroscopePeriod,
  type InsightBundle,
  type InsightDocument,
  type MatchingGender,
} from "@vedic-astro/shared";
import { generateInsightReport } from "./generate.ts";

export type KundliInsightBundleRequest = {
  chart: ChartResult;
  name?: string;
  gender?: MatchingGender;
  year?: number;
};

async function generateDocument(
  request: KundliInsightBundleRequest,
  product: "kundli" | "career" | "love" | "business" | "dasha_phal" | "horoscope",
  period?: HoroscopePeriod,
): Promise<InsightDocument> {
  const generated = await generateInsightReport({
    product,
    chart: request.chart,
    evaluation_utc: request.chart.transits?.evaluation_utc ?? request.chart.dashas.evaluation_at,
    ...(period ? { period } : {}),
    ...(period === "yearly" && request.year !== undefined ? { year: request.year } : {}),
    ...(request.name ? { name: request.name } : {}),
    ...(request.gender ? { gender: request.gender } : {}),
  });
  return { ...generated.report, meta: generated.meta };
}

export async function generateKundliInsightBundle(request: KundliInsightBundleRequest): Promise<InsightBundle> {
  const kundli = await generateDocument(request, "kundli");
  const career = await generateDocument(request, "career");
  const love = await generateDocument(request, "love");
  const business = await generateDocument(request, "business");
  const dasha_phal = await generateDocument(request, "dasha_phal");
  const daily = await generateDocument(request, "horoscope", "daily");
  const weekly = await generateDocument(request, "horoscope", "weekly");
  const monthly = await generateDocument(request, "horoscope", "monthly");
  const yearly = await generateDocument(request, "horoscope", "yearly");

  return {
    kundli,
    career,
    love,
    business,
    dasha_phal,
    horoscope: { daily, weekly, monthly, yearly },
  };
}
