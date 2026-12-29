import type { GuideAnswer } from "@vedic-astro/shared";
import { LuChevronDown } from "react-icons/lu";
import { formatGuideRange, personalise } from "../../lib/guideFormat.ts";
import { AskLink, PROSE_CLASS, SHEET_CLASS } from "./ReadingSheet.tsx";

type AnswerCardProps = {
  answer: GuideAnswer;
  name: string;
  timeZone: string;
  open: boolean;
  highlighted?: boolean;
  /** Omit to render a permanently open answer. */
  onToggle?: () => void;
  onAsk?: () => void;
};

export function AnswerCard({ answer, name, timeZone, open, highlighted, onToggle, onAsk }: AnswerCardProps) {
  const panelId = `answer-${answer.id}`;
  const expanded = open || !onToggle;
  const heading = <span className="font-display text-[1.65rem] leading-tight text-primary-text">{answer.question}</span>;

  return (
    <article id={`q-${answer.id}`} className={`${SHEET_CLASS} scroll-mt-40 p-5 sm:p-8 lg:scroll-mt-24 ${highlighted ? "answer-highlight" : ""}`}>
      <h3>
        {onToggle ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={onToggle}
            className="flex w-full cursor-pointer items-start justify-between gap-4 text-left"
          >
            {heading}
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-secondary-bg text-primary-text">
              <LuChevronDown aria-hidden className={`transition ${expanded ? "rotate-180" : ""}`} />
            </span>
          </button>
        ) : (
          heading
        )}
      </h3>

      {expanded ? (
        <div id={panelId} className="mt-5 grid gap-6">
          <p className="border-l-2 border-accent pl-4 font-display text-2xl italic leading-snug text-primary-text">{answer.verdict}</p>

          <div className="grid gap-4">
            {answer.paragraphs.map((paragraph, index) => (
              <p key={index} className={PROSE_CLASS}>
                {index === 0 ? personalise(paragraph, name) : paragraph}
              </p>
            ))}
          </div>

          {answer.items.length > 0 ? (
            <dl className="divide-y divide-secondary-border/70 border-y border-secondary-border/70">
              {answer.items.map((item, index) => (
                <div key={index} className="grid gap-1 py-3.5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
                  <dt>
                    <span className="block text-sm font-medium text-primary-text">{item.title}</span>
                    {item.label ? <span className="text-xs text-secondary-fg">{item.label}</span> : null}
                  </dt>
                  <dd className="text-sm leading-6 text-body-fg">{item.body}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {answer.timing.length > 0 ? (
            <div>
              <h4 className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-secondary-fg">Timing</h4>
              <ol className="ml-1.5 grid gap-4 border-l border-accent-soft">
                {answer.timing.map((entry) => (
                  <li key={entry.start} className="relative pl-5">
                    <span aria-hidden className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rotate-45 bg-accent-bg ring-4 ring-surface-bg" />
                    <p className="text-sm font-medium text-primary-text">{formatGuideRange(entry.start, entry.end, timeZone)}</p>
                    <p className="text-sm text-secondary-fg">{entry.label}</p>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {answer.tips.length > 0 ? (
            <div className="rounded-2xl bg-surface-alt-bg p-4 sm:p-5">
              <h4 className="mb-2 text-sm font-medium text-primary-text">What you can do</h4>
              <ul className="grid gap-2">
                {answer.tips.map((tip, index) => (
                  <li key={index} className="flex gap-3 text-sm leading-6 text-body-fg">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-accent-bg" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {onAsk ? <AskLink onClick={onAsk} /> : null}
        </div>
      ) : (
        <p className="mt-2 text-sm leading-6 text-body-fg">{answer.verdict}</p>
      )}
    </article>
  );
}
