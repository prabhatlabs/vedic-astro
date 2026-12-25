import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import type { ChartResult, InsightDocument } from "@vedic-astro/shared";
import { ApiError, fetchChart, fetchInsight } from "../../api/client.ts";
import { buildCalculationRequest, currentEvaluation, INITIAL_FORM, type BirthForm } from "../../request.ts";

type KundliSessionValue = {
  form: BirthForm;
  chart: ChartResult | null;
  insight: InsightDocument | null;
  chartError: string | null;
  insightError: string | null;
  generating: boolean;
  insightLoading: boolean;
  setForm: (form: BirthForm) => void;
  generate: (form: BirthForm) => Promise<boolean>;
  loadInsight: () => Promise<void>;
  reset: () => void;
};

const KundliSessionContext = createContext<KundliSessionValue | null>(null);

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "The request failed.";
}

export function KundliSessionProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<BirthForm>(INITIAL_FORM);
  const [chart, setChart] = useState<ChartResult | null>(null);
  const [insight, setInsight] = useState<InsightDocument | null>(null);
  const [chartError, setChartError] = useState<string | null>(null);
  const [insightError, setInsightError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [insightLoading, setInsightLoading] = useState(false);
  const insightLock = useRef(false);

  const value = useMemo<KundliSessionValue>(
    () => ({
      form,
      chart,
      insight,
      chartError,
      insightError,
      generating,
      insightLoading,
      setForm,
      async generate(nextForm) {
        setGenerating(true);
        setChartError(null);
        setInsight(null);
        setInsightError(null);
        insightLock.current = false;
        try {
          const result = await fetchChart(
            buildCalculationRequest(nextForm, currentEvaluation(nextForm.timezone)),
          );
          setForm(nextForm);
          setChart(result);
          return true;
        } catch (error) {
          setChart(null);
          setChartError(errorMessage(error));
          return false;
        } finally {
          setGenerating(false);
        }
      },
      async loadInsight() {
        if (!chart || insight || insightLock.current) return;
        insightLock.current = true;
        setInsightLoading(true);
        setInsightError(null);
        try {
          const result = await fetchInsight(buildCalculationRequest(form));
          setInsight(result);
        } catch (error) {
          setInsightError(errorMessage(error));
        } finally {
          insightLock.current = false;
          setInsightLoading(false);
        }
      },
      reset() {
        setChart(null);
        setInsight(null);
        setChartError(null);
        setInsightError(null);
      },
    }),
    [chart, chartError, form, generating, insight, insightError, insightLoading],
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
