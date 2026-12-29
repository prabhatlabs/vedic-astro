import { HOROSCOPE_PERIODS, type HoroscopePeriod, type InsightGuide } from "@vedic-astro/shared";
import { LuBriefcase, LuCalendarClock, LuCoins, LuCompass, LuHeart, LuHeartPulse, LuSparkles } from "react-icons/lu";
import { IconBadge } from "../../components/IconBadge.tsx";
import { SegmentedControl } from "../../components/SegmentedControl.tsx";
import { titleCase } from "../../lib/format.ts";
import { AskLink, FeatureCard, GuideDisclaimer, GuidePending, PROSE_CLASS, SHEET_CLASS, SectionHeading } from "./ReadingSheet.tsx";

const OPTIONS = HOROSCOPE_PERIODS.map((value) => ({ value, label: titleCase(value) }));

const ICONS: Record<string, typeof LuBriefcase> = {
  work: LuBriefcase,
  money: LuCoins,
  love: LuHeart,
  health: LuHeartPulse,
  later: LuCalendarClock,
  background: LuCompass,
};

type HoroscopePanelProps = {
  guide: InsightGuide | undefined;
  period: HoroscopePeriod;
  /** Omit to hide the period switch and render a preview. */
  onPeriodChange?: (period: HoroscopePeriod) => void;
  onAsk?: () => void;
};

export function HoroscopePanel({ guide, period, onPeriodChange, onAsk }: HoroscopePanelProps) {
  if (!guide) return <GuidePending />;
  const topics = guide.readings.filter((item) => !["later", "background"].includes(item.id));
  const notes = guide.readings.filter((item) => ["later", "background"].includes(item.id));

  return (
    <>
      {onPeriodChange ? (
        <SectionHeading eyebrow="Your outlook" title="Horoscope" action={<SegmentedControl value={period} options={OPTIONS} onChange={onPeriodChange} />} />
      ) : null}
      <FeatureCard eyebrow={`${titleCase(period)} outlook`} title={guide.headline}>
        {guide.intro}
      </FeatureCard>
      <div className="grid gap-4 sm:grid-cols-2">
        {[...topics, ...notes].map((item) => {
          const Icon = ICONS[item.id] ?? LuSparkles;
          const wide = notes.includes(item) && notes.length === 1;
          return (
            <section key={item.id} className={`${SHEET_CLASS} p-5 sm:p-6 ${wide ? "sm:col-span-2" : ""}`}>
              <div className="flex items-center gap-3">
                <IconBadge>
                  <Icon aria-hidden />
                </IconBadge>
                <h3 className="text-2xl text-primary-text">{item.title}</h3>
              </div>
              <p className={`mt-3 ${PROSE_CLASS}`}>{item.body}</p>
            </section>
          );
        })}
      </div>
      {onAsk ? <AskLink onClick={onAsk} label="Ask about this outlook" /> : null}
      {onPeriodChange ? <GuideDisclaimer text={guide.disclaimer} /> : null}
    </>
  );
}
