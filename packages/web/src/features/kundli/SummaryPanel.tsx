import type { InsightGuide } from "@vedic-astro/shared";
import { LuArrowRight, LuCompass, LuMessageCircle, LuPalette, LuRepeat, LuScale, LuSparkles, LuSun } from "react-icons/lu";
import { IconBadge } from "../../components/IconBadge.tsx";
import { personalise } from "../../lib/guideFormat.ts";
import type { KundliTabId } from "./navigation.ts";
import { FeatureCard, GuideDisclaimer, GuidePending, PROSE_CLASS, SHEET_CLASS } from "./ReadingSheet.tsx";
import { TAB_ICONS } from "./SectionNav.tsx";

const TRAIT_ICONS: Record<string, typeof LuSun> = {
  nature: LuSun,
  values: LuCompass,
  principles: LuScale,
  habits: LuRepeat,
  interests: LuPalette,
};

type SummaryPanelProps = {
  guide: InsightGuide | undefined;
  today: InsightGuide | undefined;
  name: string;
  /** Omit to hide navigation and render a preview. */
  onNavigate?: (tab: KundliTabId) => void;
  prompts?: string[];
  onAsk?: (question: string) => void;
};

export function SummaryPanel({ guide, today, name, onNavigate, prompts = [], onAsk }: SummaryPanelProps) {
  if (!guide) return <GuidePending />;

  return (
    <>
      <FeatureCard eyebrow="About you" title={guide.headline}>
        {personalise(guide.intro, name)}
      </FeatureCard>

      {today && onNavigate ? (
        <button type="button" onClick={() => onNavigate("horoscope")} className={`${SHEET_CLASS} card-lift group flex cursor-pointer items-center gap-4 p-5 text-left`}>
          <IconBadge>
            <LuSun aria-hidden />
          </IconBadge>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium uppercase tracking-[0.16em] text-secondary-fg">Today</span>
            <span className="block font-display text-2xl leading-tight text-primary-text">{today.headline}</span>
            <span className="mt-1 block text-sm text-body-fg">{today.intro}</span>
          </span>
          <LuArrowRight aria-hidden className="shrink-0 text-accent-text transition group-hover:translate-x-1" />
        </button>
      ) : null}

      <section className={`${SHEET_CLASS} divide-y divide-secondary-border/70 px-5 sm:px-8`}>
        {guide.readings.map((item) => {
          const Icon = TRAIT_ICONS[item.id] ?? LuSparkles;
          return (
            <div key={item.id} className="grid gap-3 py-6 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-8 sm:py-7">
              <div className="flex items-start gap-3 sm:block">
                <IconBadge>
                  <Icon aria-hidden />
                </IconBadge>
                <div className="sm:mt-3">
                  <h3 className="text-2xl leading-tight text-primary-text">{item.title}</h3>
                  {item.label ? <p className="mt-1 text-xs leading-5 text-secondary-fg">{item.label}</p> : null}
                </div>
              </div>
              <p className={PROSE_CLASS}>{item.body}</p>
            </div>
          );
        })}
      </section>

      {onAsk && prompts.length > 0 ? (
        <section className="rounded-[1.35rem] border border-accent-soft bg-surface-alt-bg p-5 sm:p-6">
          <h3 className="flex items-center gap-2 text-2xl text-primary-text">
            <LuMessageCircle aria-hidden className="text-lg text-accent-text" />
            Curious about something?
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {prompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onAsk(prompt)}
                className="cursor-pointer rounded-full border border-secondary-border bg-surface-bg px-4 py-2 text-left text-sm text-body-fg transition hover:border-accent hover:text-primary-text"
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {onNavigate ? (
      <>
          <section className="mt-4">
            <h2 className="mb-4 text-3xl text-primary-text">Your life questions</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {guide.categories.map((category) => {
                const Icon = TAB_ICONS[category.id];
                const count = category.answers.length;
                return (
                  <button key={category.id} type="button" onClick={() => onNavigate(category.id)} className={`${SHEET_CLASS} card-lift group flex cursor-pointer flex-col p-5 text-left`}>
                    <span className="flex w-full items-center justify-between">
                      <IconBadge>
                        <Icon aria-hidden />
                      </IconBadge>
                      <span className="text-xs text-secondary-fg">{count === 1 ? "1 answer" : `${count} answers`}</span>
                    </span>
                    <span className="mt-3 font-display text-2xl leading-tight text-primary-text">{category.title}</span>
                    <span className="mt-1 text-sm leading-6 text-body-fg">{category.overview}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <GuideDisclaimer text={guide.disclaimer} />
      </>
      ) : null}
    </>
  );
}
