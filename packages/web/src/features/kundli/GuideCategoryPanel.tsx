import { useEffect, useState } from "react";
import type { GuideAnswer, GuideCategoryId, InsightGuide } from "@vedic-astro/shared";
import { AnswerCard } from "./AnswerCard.tsx";
import { GuideDisclaimer, GuidePending, SectionHeading } from "./ReadingSheet.tsx";

type GuideCategoryPanelProps = {
  guide: InsightGuide | undefined;
  category: GuideCategoryId;
  name: string;
  timeZone: string;
  focusId: string | null;
  onAsk?: (answer: GuideAnswer) => void;
};

export function GuideCategoryPanel({ guide, category, name, timeZone, focusId, onAsk }: GuideCategoryPanelProps) {
  const section = guide?.categories.find((item) => item.id === category);
  const ids = section?.answers.map((item) => item.id) ?? [];
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(window.matchMedia("(min-width: 1024px)").matches ? ids : [focusId ?? ids[0] ?? ""]),
  );

  useEffect(() => {
    if (!focusId) return;
    setOpen((current) => new Set(current).add(focusId));
    const timer = window.setTimeout(() => document.getElementById(`q-${focusId}`)?.scrollIntoView({ block: "start" }), 60);
    return () => window.clearTimeout(timer);
  }, [focusId]);

  if (!guide || !section) return <GuidePending />;
  const multiple = ids.length > 1;
  const allOpen = ids.every((id) => open.has(id));

  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      <SectionHeading
        eyebrow={multiple ? `${ids.length} questions answered` : "Life question"}
        title={section.title}
        description={section.overview}
        action={
          multiple ? (
            <button
              type="button"
              onClick={() => setOpen(new Set(allOpen ? [] : ids))}
              className="cursor-pointer py-1 text-sm font-medium text-primary-text underline-offset-4 hover:underline"
            >
              {allOpen ? "Collapse all" : "Expand all"}
            </button>
          ) : undefined
        }
      />
      {section.answers.map((answer) => (
        <AnswerCard
          key={answer.id}
          answer={answer}
          name={name}
          timeZone={timeZone}
          open={open.has(answer.id)}
          highlighted={focusId === answer.id}
          {...(multiple ? { onToggle: () => toggle(answer.id) } : {})}
          {...(onAsk ? { onAsk: () => onAsk(answer) } : {})}
        />
      ))}
      <GuideDisclaimer text={guide.disclaimer} />
    </>
  );
}
