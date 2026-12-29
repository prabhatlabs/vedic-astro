import { useState } from "react";
import type { GuideAnswer } from "@vedic-astro/shared";
import { LuCalendarRange, LuChevronDown } from "react-icons/lu";
import { Badge } from "../../components/Badge.tsx";
import { BulletList } from "../../components/BulletList.tsx";
import { Card } from "../../components/Card.tsx";
import { Text } from "../../components/Text.tsx";
import { formatGuideRange, personalise } from "../../lib/guideFormat.ts";

type AnswerCardProps = {
  answer: GuideAnswer;
  name: string;
  timeZone: string;
  defaultOpen?: boolean;
};

export function AnswerCard({ answer, name, timeZone, defaultOpen = false }: AnswerCardProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = `answer-${answer.id}`;

  return (
    <Card>
      <div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full cursor-pointer items-start justify-between gap-4 text-left"
        >
          <span className="grid gap-2">
            <span className="font-display text-2xl leading-tight text-primary-text">{answer.question}</span>
            <Text as="span" variant="body" className="font-medium">
              {answer.verdict}
            </Text>
          </span>
          <LuChevronDown aria-hidden className={`mt-1 shrink-0 text-xl text-accent-text transition ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open ? (
        <div id={panelId} className="mt-4 grid gap-4 border-t border-secondary-border/80 pt-4">
          {answer.paragraphs.map((paragraph, index) => (
            <Text key={index} variant="lead">
              {index === 0 ? personalise(paragraph, name) : paragraph}
            </Text>
          ))}

          {answer.items.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {answer.items.map((item, index) => (
                <div key={index} className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Text variant="emphasis">{item.title}</Text>
                    {item.label ? <Badge tone="secondary">{item.label}</Badge> : null}
                  </div>
                  <Text variant="body" className="mt-1">
                    {item.body}
                  </Text>
                </div>
              ))}
            </div>
          ) : null}

          {answer.timing.length > 0 ? (
            <ul className="grid gap-2">
              {answer.timing.map((entry) => (
                <li key={entry.start} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-secondary-bg px-4 py-2.5 text-sm">
                  <LuCalendarRange aria-hidden className="text-accent-text" />
                  <span className="font-medium text-primary-text">{formatGuideRange(entry.start, entry.end, timeZone)}</span>
                  <span className="text-secondary-fg">{entry.label}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {answer.tips.length > 0 ? (
            <div className="grid gap-2">
              <Text variant="label">What you can do</Text>
              <BulletList items={answer.tips} />
            </div>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
