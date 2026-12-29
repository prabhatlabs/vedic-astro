import { useState } from "react";
import { HOROSCOPE_PERIODS, type ChartResult, type HoroscopePeriod, type ProductId } from "@vedic-astro/shared";
import { LuChevronDown } from "react-icons/lu";
import { BulletList } from "../../components/BulletList.tsx";
import { SelectField } from "../../components/SelectField.tsx";
import { SegmentedControl } from "../../components/SegmentedControl.tsx";
import { titleCase } from "../../lib/format.ts";
import { formatInsightText } from "../../lib/insightFormat.ts";
import type { BirthForm } from "../../request.ts";
import { BasicPanel } from "./BasicPanel.tsx";
import { ChartsPanel } from "./ChartsPanel.tsx";
import { DashaPanel } from "./DashaPanel.tsx";
import { InsightReading } from "./InsightReading.tsx";
import { LifeSectionPanel } from "./LifeSectionPanel.tsx";
import type { TechnicalViewId } from "./navigation.ts";
import { SHEET_CLASS, SectionHeading } from "./ReadingSheet.tsx";
import { useKundliSession } from "./session.tsx";

const VIEWS: Array<{ value: TechnicalViewId; label: string }> = [
  { value: "profile", label: "Birth profile" },
  { value: "charts", label: "Charts" },
  { value: "dashas", label: "Dashas" },
  { value: "topics", label: "Topic facts" },
  { value: "reading", label: "Full reading" },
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
      <SectionHeading eyebrow="For experts" title="Technical details" />
      <SegmentedControl ariaLabel="Technical views" options={VIEWS} value={view} onChange={onViewChange} />
      {view === "profile" ? <BasicPanel form={form} chart={chart} /> : null}
      {view === "charts" ? <ChartsPanel chart={chart} /> : null}
      {view === "dashas" ? <DashaPanel chart={chart} /> : null}
      {view === "topics" ? (
        <>
          {insight?.guide ? (
            <section className={`${SHEET_CLASS} px-5 py-5 sm:px-6`}>
              <h3 className="text-2xl text-primary-text">Reasoning behind each answer</h3>
              <div className="mt-3 divide-y divide-secondary-border/70">
                {insight.guide.categories.map((category) => (
                  <details key={category.id} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-sm font-medium text-primary-text [&::-webkit-details-marker]:hidden">
                      {category.title}
                      <LuChevronDown aria-hidden className="transition group-open:rotate-180" />
                    </summary>
                    <div className="grid gap-5 pb-5">
                      {category.answers.map((answer) => (
                        <div key={answer.id} className="grid gap-2">
                          <p className="text-sm font-medium text-body-fg">{answer.question}</p>
                          <BulletList items={answer.basis.map((item) => formatInsightText(item, timeZone))} />
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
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
