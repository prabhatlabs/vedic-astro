import type { ChartResult, InsightDocument } from "@vedic-astro/shared";
import { Card } from "../../components/Card.tsx";
import { InsightReading } from "./InsightReading.tsx";

type ReportPanelProps = {
  chart: ChartResult;
  insight: InsightDocument | null;
  insightLoading: boolean;
};

export function ReportPanel({ chart, insight, insightLoading }: ReportPanelProps) {
  const presentYogas = chart.yogas.filter((yoga) => yoga.status === "present");
  const timeZone = chart.birth_input.timezone;

  return (
    <div className="grid gap-5">
      <Card title="Calculated Yogas">
        {presentYogas.length === 0 ? (
          <p className="text-sm text-muted">No implemented yoga is marked present in this chart.</p>
        ) : (
          <ul className="grid gap-3">
            {presentYogas.map((yoga) => (
              <li key={yoga.rule_id} className="rounded-xl border border-line bg-ivory px-4 py-3">
                <p className="font-medium text-maroon">{yoga.name}</p>
                <p className="mt-1 text-sm text-muted">{yoga.source}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <InsightReading insight={insight} insightLoading={insightLoading} timeZone={timeZone} eyebrow="Free Report" />
    </div>
  );
}
