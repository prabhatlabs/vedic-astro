import { useState } from "react";
import { Button } from "../../components/Button.tsx";
import { Tabs } from "../../components/Tabs.tsx";
import { AnswerCard } from "../kundli/AnswerCard.tsx";
import { FeatureCard, PROSE_CLASS, SHEET_CLASS } from "../kundli/ReadingSheet.tsx";
import { focusBirthForm } from "./BirthFormCard.tsx";
import { SAMPLE_NAME, SAMPLE_TABS, SAMPLE_TIME_ZONE } from "./content.ts";
import { LandingHeading } from "./LandingSections.tsx";

export function SamplePreview() {
  const [active, setActive] = useState(SAMPLE_TABS[0]!.id);
  const tab = SAMPLE_TABS.find((item) => item.id === active) ?? SAMPLE_TABS[0]!;

  return (
    <section id="sample" className="grid scroll-mt-28 items-start gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-14">
      <div className="lg:sticky lg:top-28">
        <LandingHeading
          eyebrow="Sample reading"
          title="See what you'll get"
          description="No jargon to decode. Each answer starts with the point, then explains it and suggests what you can do."
        />
        <Button type="button" variant="secondary" className="mt-6" onClick={focusBirthForm}>
          Try it with my details
        </Button>
      </div>
      <div className="grid min-w-0 gap-5">
        <Tabs tabs={SAMPLE_TABS} value={active} onChange={setActive} />
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-secondary-fg">Example for {SAMPLE_NAME}, a fictional person</p>
        <div aria-live="polite" className="grid min-w-0 gap-5 lg:min-h-[34rem] lg:content-start">
          {tab.kind === "answer" ? (
            <AnswerCard answer={tab.answer} name={SAMPLE_NAME} timeZone={SAMPLE_TIME_ZONE} open />
          ) : (
            <>
              <FeatureCard eyebrow={tab.eyebrow} title={tab.headline}>
                {tab.intro}
              </FeatureCard>
              <div className={`${SHEET_CLASS} divide-y divide-secondary-border/70 px-5 sm:px-8`}>
                {tab.readings.map((item) => (
                  <div key={item.title} className="grid gap-2 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                    <div>
                      <h3 className="text-2xl leading-tight text-primary-text">{item.title}</h3>
                      {item.label ? <p className="mt-1 text-xs text-secondary-fg">{item.label}</p> : null}
                    </div>
                    <p className={PROSE_CLASS}>{item.body}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
