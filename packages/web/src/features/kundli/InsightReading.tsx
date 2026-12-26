import type { InsightDocument } from "@vedic-astro/shared";
import { LuCircleAlert, LuScrollText, LuShield, LuSparkles } from "react-icons/lu";
import { Badge } from "../../components/Badge.tsx";
import { BulletList } from "../../components/BulletList.tsx";
import { Card } from "../../components/Card.tsx";
import { Eyebrow } from "../../components/Eyebrow.tsx";
import { Heading } from "../../components/Heading.tsx";
import { Text } from "../../components/Text.tsx";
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
        <Eyebrow variant="label" withOm>
          {eyebrow}
        </Eyebrow>
        <Heading as="h2" size="feature" className="mt-2">
          {formatInsightText(insight.title, timeZone)}
        </Heading>
        <Text className="mt-3 text-secondary-fg">{formatInsightText(insight.summary, timeZone)}</Text>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {insight.insights.map((item) => (
          <Card key={`${item.topic}-${item.timing}`}>
            <div className="flex items-start justify-between gap-3">
              <Heading as="h3" size="sub" className="flex items-center gap-2">
                <LuSparkles className="text-accent-text" />
                {titleCase(formatInsightText(item.topic, timeZone))}
              </Heading>
              <Badge tone="secondary">{item.confidence}</Badge>
            </div>
            <Text variant="body" className="mt-3">
              {formatInsightText(item.prediction, timeZone)}
            </Text>
            <Text variant="caption" className="mt-3">
              Timing · {formatInsightText(item.timing, timeZone)}
            </Text>
            <BulletList
              gap="xs"
              className="mt-3"
              items={item.supporting_facts.map((fact) => formatInsightFact(fact, timeZone))}
            />
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Guidance" icon={<LuScrollText />}>
          <BulletList items={insight.guidance.map((item) => formatInsightText(item, timeZone))} />
        </Card>
        <Card title="Cautions" icon={<LuCircleAlert />}>
          <BulletList items={insight.cautions.map((item) => formatInsightText(item, timeZone))} />
        </Card>
        <Card title="Qualifications" icon={<LuShield />}>
          <BulletList items={insight.qualifications.map((item) => formatInsightText(item, timeZone))} />
        </Card>
      </div>
    </>
  );
}
