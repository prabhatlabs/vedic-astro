import { useEffect } from "react";
import type { ChartResult, InsightDocument } from "@vedic-astro/shared";
import { Badge } from "../../components/Badge.tsx";
import { Button } from "../../components/Button.tsx";
import { Card } from "../../components/Card.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
import { Spinner } from "../../components/Spinner.tsx";
import { titleCase } from "../../lib/format.ts";

type ReportPanelProps = {
  chart: ChartResult;
  insight: InsightDocument | null;
  insightError: string | null;
  insightLoading: boolean;
  onLoad: () => void;
};

export function ReportPanel({ chart, insight, insightError, insightLoading, onLoad }: ReportPanelProps) {
  useEffect(() => {
    if (!insight && !insightLoading && !insightError) onLoad();
  }, [insight, insightError, insightLoading, onLoad]);

  const presentYogas = chart.yogas.filter((yoga) => yoga.status === "present");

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

      {insightLoading ? <Spinner label="Preparing the kundli report..." /> : null}
      {insightError ? (
        <div className="grid gap-3">
          <ErrorBanner title="The free report could not be prepared" message={insightError} />
          <div>
            <Button type="button" variant="secondary" onClick={onLoad}>
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {insight ? (
        <>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-saffron-deep">Free Report</p>
            <h2 className="mt-2 font-display text-4xl text-maroon">{insight.title}</h2>
            <p className="mt-3 text-muted">{insight.summary}</p>
          </Card>
          <div className="grid gap-4 lg:grid-cols-2">
            {insight.insights.map((item) => (
              <Card key={`${item.topic}-${item.timing}`}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-2xl text-maroon">{titleCase(item.topic)}</h3>
                  <Badge tone="muted">{item.confidence}</Badge>
                </div>
                <p className="mt-3 text-sm leading-6 text-ink">{item.prediction}</p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">Timing · {item.timing}</p>
                <ul className="mt-3 grid gap-1 text-sm text-muted">
                  {item.supporting_facts.map((fact) => (
                    <li key={fact}>• {fact}</li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card title="Guidance">
              <ul className="grid gap-2 text-sm text-muted">
                {insight.guidance.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </Card>
            <Card title="Cautions">
              <ul className="grid gap-2 text-sm text-muted">
                {insight.cautions.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </Card>
            <Card title="Qualifications">
              <ul className="grid gap-2 text-sm text-muted">
                {insight.qualifications.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
