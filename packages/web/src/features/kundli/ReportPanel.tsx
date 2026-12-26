import type { ChartResult, InsightDocument } from "@vedic-astro/shared";
import { LuStar } from "react-icons/lu";
import { Card } from "../../components/Card.tsx";
import { EmptyState } from "../../components/EmptyState.tsx";
import { List } from "../../components/List.tsx";
import { ListCard } from "../../components/ListCard.tsx";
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
          <EmptyState variant="inline" message="No implemented yoga is marked present in this chart." />
        ) : (
          <List gap="md">
            {presentYogas.map((yoga) => (
              <ListCard
                key={yoga.rule_id}
                icon={<LuStar className="text-accent-text" />}
                title={yoga.name}
                description={yoga.source}
              />
            ))}
          </List>
        )}
      </Card>

      <InsightReading insight={insight} insightLoading={insightLoading} timeZone={timeZone} eyebrow="Free Report" />
    </div>
  );
}
