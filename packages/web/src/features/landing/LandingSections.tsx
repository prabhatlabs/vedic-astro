import { LuChevronDown, LuCompass, LuHourglass, LuLayers, LuSparkles, LuSun } from "react-icons/lu";
import { Button } from "../../components/Button.tsx";
import { Eyebrow } from "../../components/Eyebrow.tsx";
import { IconBadge } from "../../components/IconBadge.tsx";
import { NorthChart } from "../../components/KundliHeroArt.tsx";
import { ZodiacWheel } from "../../components/ZodiacWheel.tsx";
import { TAB_LABELS } from "../kundli/navigation.ts";
import { SHEET_CLASS } from "../kundli/ReadingSheet.tsx";
import { TAB_ICONS } from "../kundli/SectionNav.tsx";
import { focusBirthForm } from "./BirthFormCard.tsx";
import { EXPERT_FEATURES, FAQS, LIFE_AREAS, STEPS } from "./content.ts";

export function LandingHeading({ eyebrow, title, description, center = false }: { eyebrow: string; title: string; description?: string; center?: boolean }) {
  return (
    <header className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <Eyebrow variant="label" withOm className={center ? "justify-center" : ""}>
        {eyebrow}
      </Eyebrow>
      <h2 className="mt-2 text-4xl leading-[1.05] text-primary-text sm:text-5xl">{title}</h2>
      {description ? <p className="mt-4 leading-7 text-body-fg">{description}</p> : null}
    </header>
  );
}

// Bento layout on a six-column grid.
const TILE_SPAN = ["sm:col-span-2 lg:col-span-4", "lg:col-span-2", "lg:col-span-3", "lg:col-span-3", "lg:col-span-3", "sm:col-span-2 lg:col-span-3"];

export function LifeAreas() {
  return (
    <section id="included" className="grid scroll-mt-28 gap-8 sm:gap-10">
      <LandingHeading center eyebrow="What's inside" title="Fifteen questions, six areas of life" description="Along with a portrait of your nature and a horoscope for the day, week, month and year." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {LIFE_AREAS.map((area, index) => {
          const Icon = TAB_ICONS[area.id];
          return (
            <article key={area.id} className={`${SHEET_CLASS} flex flex-col p-6 sm:p-7 ${TILE_SPAN[index]} ${area.more ? "bg-surface-warm-bg!" : ""}`}>
              <div className="flex items-center gap-3">
                <IconBadge>
                  <Icon aria-hidden />
                </IconBadge>
                <h3 className="flex-1 text-xl leading-tight text-primary-text">{TAB_LABELS[area.id]}</h3>
                <span className="text-xs text-secondary-fg">{area.count === 1 ? "1 answer" : `${area.count} answers`}</span>
              </div>
              <p className={`mt-5 font-display leading-tight text-primary-text ${area.more ? "text-3xl sm:text-4xl" : "text-[1.7rem]"}`}>{area.question}</p>
              {area.more ? <p className="mt-3 text-sm leading-6 text-body-fg">{area.more}</p> : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-28 rounded-[1.6rem] border border-accent bg-primary-bg px-6 py-12 shadow-card-back sm:px-12 sm:py-16">
      <header className="text-center">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-soft">How it works</p>
        <h2 className="mt-3 text-4xl leading-tight text-primary-fg sm:text-5xl">From birth moment to clear answers</h2>
      </header>
      <ol className="relative mt-10 grid gap-8 sm:mt-12 md:gap-10 md:grid-cols-3">
        <span aria-hidden className="absolute left-[calc((100%-5rem)/6)] right-[calc((100%-5rem)/6)] top-7 hidden h-px bg-accent/70 lg:block" />
        {STEPS.map((step, index) => (
          <li key={step.title} className="relative flex gap-5 md:flex-col md:items-center md:text-center">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-accent bg-primary-bg-hover font-display text-3xl lining-nums text-accent-soft">{index + 1}</span>
            <div>
              <h3 className="text-2xl text-primary-fg">{step.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-primary-fg/80">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const EXPERT_ICONS = [LuSun, LuLayers, LuHourglass, LuCompass];

const CHART_MARKS = [["Su", 50, 27], ["Mo", 73, 50], ["Ju", 50, 73], ["Ve", 27, 50], ["Ma", 27, 12], ["Sa", 73, 88]] as const;

export function ForExperts() {
  return (
    <section id="experts" className="grid scroll-mt-28 items-center gap-8 sm:gap-10 lg:grid-cols-2 lg:gap-16">
      <div aria-hidden className="mx-auto hidden w-full max-w-md rounded-[1.6rem] border border-accent bg-primary-bg-hover p-8 shadow-card-back sm:block">
        <div className="relative">
          <NorthChart className="w-full" />
          {CHART_MARKS.map(([mark, x, y]) => (
            <span key={mark} style={{ left: `${x}%`, top: `${y}%` }} className="absolute -translate-x-1/2 -translate-y-1/2 font-display text-xl text-accent-soft">
              {mark}
            </span>
          ))}
        </div>
      </div>
      <div>
        <LandingHeading eyebrow="For experts" title="The full chart is one tap away" description="If you read charts yourself, every technical detail is in its own section." />
        <ul className="mt-6 divide-y divide-secondary-border/80 [&>li:last-child]:pb-0">
          {EXPERT_FEATURES.map((feature, index) => {
            const Icon = EXPERT_ICONS[index]!;
            return (
              <li key={feature.title} className="flex gap-4 py-4">
                <IconBadge>
                  <Icon aria-hidden />
                </IconBadge>
                <div>
                  <h3 className="text-2xl leading-tight text-primary-text">{feature.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-body-fg">{feature.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="grid scroll-mt-28 gap-8 sm:gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-14">
      <LandingHeading
        eyebrow="FAQ"
        title="Before you begin"
        description="Quick answers about what it costs, what you need to get started and how to make sense of your reading."
      />
      <div className={`${SHEET_CLASS} divide-y divide-secondary-border/70 px-5 sm:px-8`}>
        {FAQS.map((item) => (
          <details key={item.question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-2xl leading-tight text-primary-text [&::-webkit-details-marker]:hidden">
              {item.question}
              <LuChevronDown aria-hidden className="shrink-0 text-lg text-accent-text transition group-open:rotate-180" />
            </summary>
            <p className="max-w-[65ch] pb-6 leading-7 text-body-fg">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section className="relative overflow-hidden rounded-[1.6rem] border border-accent-soft bg-surface-warm-bg px-6 py-14 text-center sm:py-16">
      <ZodiacWheel om inner={0.6} iconSize={0.17} className="absolute -left-40 top-1/2 hidden w-[28rem] -translate-y-1/2 text-accent-text opacity-20 lg:block" />
      <ZodiacWheel om inner={0.6} iconSize={0.17} className="absolute -right-40 top-1/2 hidden w-[28rem] -translate-y-1/2 text-accent-text opacity-20 lg:block" />
      <div className="relative mx-auto max-w-xl">
        <h2 className="text-4xl leading-tight text-primary-text sm:text-5xl">See what your kundli says</h2>
        <p className="mt-3 leading-7 text-body-fg">All it takes is your date, time and place of birth.</p>
        <Button type="button" size="lg" className="mt-7" onClick={focusBirthForm}>
          <LuSparkles aria-hidden />
          Get my free reading
        </Button>
      </div>
    </section>
  );
}
