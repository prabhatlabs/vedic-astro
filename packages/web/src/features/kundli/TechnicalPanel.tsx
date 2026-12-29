import { useState } from "react";
import { HOROSCOPE_PERIODS, type ChartResult, type HoroscopePeriod, type ProductId } from "@vedic-astro/shared";
import { LuListChecks } from "react-icons/lu";
import { BulletList } from "../../components/BulletList.tsx";
import { Card } from "../../components/Card.tsx";
import { SelectField } from "../../components/SelectField.tsx";
import { Tabs } from "../../components/Tabs.tsx";
import { Text } from "../../components/Text.tsx";
import { titleCase } from "../../lib/format.ts";
import { formatInsightText } from "../../lib/insightFormat.ts";
import type { BirthForm } from "../../request.ts";
import { BasicPanel } from "./BasicPanel.tsx";
import { ChartsPanel } from "./ChartsPanel.tsx";
import { DashaPanel } from "./DashaPanel.tsx";
import { InsightReading } from "./InsightReading.tsx";
import { LifeSectionPanel } from "./LifeSectionPanel.tsx";
import type { TechnicalViewId } from "./navigation.ts";
import { useKundliSession } from "./session.tsx";

const VIEWS: Array<{ id: TechnicalViewId; label: string }> = [
  { id: "profile", label: "Birth profile" },
  { id: "charts", label: "Charts" },
  { id: "dashas", label: "Dashas" },
  { id: "topics", label: "Topic facts" },
  { id: "reading", label: "Full reading" },
];

const REPORTS: Array<{ value: string; label: string; product: ProductId; period?: HoroscopePeriod }> = [
  { value: "kundli", label: "Kundli", product: "kundli" },
  { value: "career", label: "Career", product: "career" },
  { value: "love", label: "Marriage", product: "love" },
  { value: "business", label: "Business", product: "business" },
  { value: "dasha_phal", label: "Dasha phal", product: "dasha_phal" },
  ...HOROSCOPE_PERIODS.map((period) => ({ value: period, label: `${titleCase(period)} horoscope`, product: "horoscope" as const, period })),
];

type TechnicalPanelProps = {
  form: BirthForm;
  chart: ChartResult;
  view: TechnicalViewId;
  onViewChange: (view: TechnicalViewId) => void;
};

export function TechnicalPanel({ form, chart, view, onViewChange }: TechnicalPanelProps) {
  const { insight, insightLoading, getInsight } = useKundliSession();
  const [reportId, setReportId] = useState("kundli");
  const report = REPORTS.find((item) => item.value === reportId) ?? REPORTS[0]!;
  const timeZone = chart.birth_input.timezone;

  return (
    <div className="grid min-w-0 gap-5">
      <Tabs tabs={VIEWS} value={view} onChange={onViewChange} sticky={false} />
      {view === "profile" ? <BasicPanel form={form} chart={chart} /> : null}
      {view === "charts" ? <ChartsPanel chart={chart} /> : null}
      {view === "dashas" ? <DashaPanel chart={chart} /> : null}
      {view === "topics" ? (
        <>
          {insight?.guide?.categories.map((category) => (
            <Card key={category.id} title={`Basis: ${category.title}`} icon={<LuListChecks />}>
              <div className="grid gap-5">
                {category.answers.map((answer) => (
                  <div key={answer.id} className="grid gap-2">
                    <Text variant="emphasis">{answer.question}</Text>
                    <BulletList items={answer.basis.map((item) => formatInsightText(item, timeZone))} />
                  </div>
                ))}
              </div>
            </Card>
          ))}
          <LifeSectionPanel chart={chart} />
        </>
      ) : null}
      {view === "reading" ? (
        <>
          <div className="max-w-xs">
            <SelectField label="Report" name="report" value={reportId} options={REPORTS} onChange={(event) => setReportId(event.target.value)} />
          </div>
          <InsightReading
            insight={getInsight(report.product, report.period)}
            insightLoading={insightLoading}
            timeZone={timeZone}
            eyebrow="Full reading"
          />
        </>
      ) : null}
    </div>
  );
}
