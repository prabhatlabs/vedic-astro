import type { ChartResult, InsightDocument } from "@vedic-astro/shared";
import { LuStar } from "react-icons/lu";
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
      <Card title="Calculated Yogas" icon={<LuStar />}>
        {presentYogas.length === 0 ? (
          <p className="text-sm text-muted">No implemented yoga is marked present in this chart.</p>
        ) : (
          <ul className="grid gap-3">
            {presentYogas.map((yoga) => (
              <li key={yoga.rule_id} className="rounded-xl border border-line bg-[#fffdf7] px-4 py-3">
                <p className="flex items-center gap-2 font-medium text-ink">
                  <LuStar className="text-saffron-deep" />
                  {yoga.name}
                </p>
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
