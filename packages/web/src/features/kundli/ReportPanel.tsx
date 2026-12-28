import type { ChartResult, InsightDocument } from "@vedic-astro/shared";
import { InsightReading } from "./InsightReading.tsx";

type ReportPanelProps = {
  chart: ChartResult;
  insight: InsightDocument | null;
  insightLoading: boolean;
};

export function ReportPanel({ chart, insight, insightLoading }: ReportPanelProps) {
  return (
    <div className="grid gap-5">
      <InsightReading
        insight={insight}
        insightLoading={insightLoading}
        timeZone={chart.birth_input.timezone}
        eyebrow="More details"
      />
    </div>
  );
}
