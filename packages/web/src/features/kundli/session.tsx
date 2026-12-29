import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type {
  ChartResult,
  EvaluationInput,
  HoroscopePeriod,
  InsightBundle,
  InsightDocument,
  ProductId,
} from "@vedic-astro/shared";
import { ApiError, fetchChart, fetchInsightBundle } from "../../api/client.ts";
import {
  buildCalculationRequest,
  buildInsightRequest,
  currentEvaluation,
  INITIAL_FORM,
  type BirthForm,
} from "../../request.ts";

type KundliSessionValue = {
  form: BirthForm;
  chart: ChartResult | null;
  evaluation: EvaluationInput | null;
  insights: InsightBundle | null;
  insight: InsightDocument | null;
  polished: InsightDocument | null;
  setPolished: (doc: InsightDocument | null) => void;
  chartError: string | null;
  insightError: string | null;
  generating: boolean;
  insightLoading: boolean;
  setForm: (form: BirthForm) => void;
  generate: (form: BirthForm) => Promise<boolean>;
  loadInsights: (force?: boolean) => Promise<void>;
  getInsight: (product?: ProductId, period?: HoroscopePeriod) => InsightDocument | null;
  reset: () => void;
};

const KundliSessionContext = createContext<KundliSessionValue | null>(null);

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "The request failed.";
}

function insightFromBundle(
  bundle: InsightBundle | null,
  product: ProductId = "kundli",
  period?: HoroscopePeriod,
): InsightDocument | null {
  if (!bundle) return null;
  if (product === "horoscope") return bundle.horoscope[period ?? "daily"] ?? null;
  if (product === "career") return bundle.career;
  if (product === "love") return bundle.love;
  if (product === "business") return bundle.business;
  if (product === "dasha_phal") return bundle.dasha_phal;
  return bundle.kundli;
}

export function KundliSessionProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<BirthForm>(INITIAL_FORM);
  const [chart, setChart] = useState<ChartResult | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationInput | null>(null);
  const [insights, setInsights] = useState<InsightBundle | null>(null);
  const [polish, setPolish] = useState<{ source: InsightDocument; doc: InsightDocument } | null>(null);
  const [chartError, setChartError] = useState<string | null>(null);
  const [insightError, setInsightError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [insightLoading, setInsightLoading] = useState(false);
  const insightLock = useRef(false);

  const value = useMemo<KundliSessionValue>(
    () => ({
      form,
      chart,
      evaluation,
      insights,
      insight: insights?.kundli ?? null,
      polished: polish && polish.source === insights?.kundli ? polish.doc : null,
      setPolished: (doc) => setPolish(doc && insights ? { source: insights.kundli, doc } : null),
      chartError,
      insightError,
      generating,
      insightLoading,
      setForm,
      async generate(nextForm) {
        setGenerating(true);
        setChartError(null);
        setInsights(null);
        setInsightError(null);
        setInsightLoading(false);
        insightLock.current = false;
        try {
          const nextEvaluation = currentEvaluation(nextForm.timezone);
          const result = await fetchChart(buildCalculationRequest(nextForm, nextEvaluation));
          setForm(nextForm);
          setEvaluation(nextEvaluation);
          setChart(result);
          return true;
        } catch (error) {
          setChart(null);
          setEvaluation(null);
          setChartError(errorMessage(error));
          return false;
        } finally {
          setGenerating(false);
        }
      },
      async loadInsights(force = false) {
        if (!chart || insights || insightLock.current) return;
        if (insightError && !force) return;
        insightLock.current = true;
        setInsightLoading(true);
        setInsightError(null);
        try {
          const year = evaluation ? Number(evaluation.date.slice(0, 4)) : undefined;
          const result = await fetchInsightBundle(
            buildInsightRequest(form, {
              ...(evaluation ? { evaluation } : {}),
              bundle: true,
              ...(year !== undefined ? { year } : {}),
            }),
          );
          setInsights(result);
        } catch (error) {
          setInsightError(errorMessage(error));
        } finally {
          insightLock.current = false;
          setInsightLoading(false);
        }
      },
      getInsight(product = "kundli", period) {
        return insightFromBundle(insights, product, period);
      },
      reset() {
        setChart(null);
        setEvaluation(null);
        setInsights(null);
        setChartError(null);
        setInsightError(null);
        setInsightLoading(false);
        insightLock.current = false;
      },
    }),
    [chart, chartError, evaluation, form, generating, insightError, insightLoading, insights, polish],
  );

  return <KundliSessionContext.Provider value={value}>{children}</KundliSessionContext.Provider>;
}

export function useKundliSession(): KundliSessionValue {
  const value = useContext(KundliSessionContext);
  if (!value) {
    throw new Error("useKundliSession must be used within KundliSessionProvider");
  }
  return value;
}
