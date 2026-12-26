import type { InsightDocument } from "@vedic-astro/shared";
import { LuCircleAlert, LuScrollText, LuShield, LuSparkles } from "react-icons/lu";
import { Badge } from "../../components/Badge.tsx";
import { Card } from "../../components/Card.tsx";
import { LotusMark } from "../../components/Ornament.tsx";
import { titleCase } from "../../lib/format.ts";
import { formatInsightFact, formatInsightText } from "../../lib/insightFormat.ts";

type InsightReadingProps = {
  insight: InsightDocument | null;
  insightLoading: boolean;
  timeZone: string;
  eyebrow: string;
};

export function InsightReading({ insight, insightLoading, timeZone, eyebrow }: InsightReadingProps) {
  if (insightLoading || !insight) return null;

  return (
    <>
      <Card>
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-saffron-deep">
          <LotusMark className="h-4 w-4" />
          {eyebrow}
        </p>
        <h2 className="mt-2 font-display text-4xl font-semibold text-ink">{formatInsightText(insight.title, timeZone)}</h2>
        <p className="mt-3 text-muted">{formatInsightText(insight.summary, timeZone)}</p>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {insight.insights.map((item) => (
          <Card key={`${item.topic}-${item.timing}`}>
            <div className="flex items-start justify-between gap-3">
              <h3 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink">
                <LuSparkles className="text-saffron-deep" />
                {titleCase(formatInsightText(item.topic, timeZone))}
              </h3>
              <Badge tone="muted">{item.confidence}</Badge>
            </div>
            <p className="mt-3 text-sm leading-6 text-ink">{formatInsightText(item.prediction, timeZone)}</p>
            <p className="mt-3 text-xs font-semibold tracking-wide text-muted">
              Timing · {formatInsightText(item.timing, timeZone)}
            </p>
            <ul className="mt-3 grid gap-1 text-sm text-muted">
              {item.supporting_facts.map((fact) => (
                <li key={fact}>• {formatInsightFact(fact, timeZone)}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Guidance" icon={<LuScrollText />}>
          <ul className="grid gap-2 text-sm text-muted">
            {insight.guidance.map((item) => (
              <li key={item}>• {formatInsightText(item, timeZone)}</li>
            ))}
          </ul>
        </Card>
        <Card title="Cautions" icon={<LuCircleAlert />}>
          <ul className="grid gap-2 text-sm text-muted">
            {insight.cautions.map((item) => (
              <li key={item}>• {formatInsightText(item, timeZone)}</li>
            ))}
          </ul>
        </Card>
        <Card title="Qualifications" icon={<LuShield />}>
          <ul className="grid gap-2 text-sm text-muted">
            {insight.qualifications.map((item) => (
              <li key={item}>• {formatInsightText(item, timeZone)}</li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
