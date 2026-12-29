import type { GuideCategoryId, GuideReading } from "@vedic-astro/shared";
import { Card } from "../../components/Card.tsx";
import { Heading } from "../../components/Heading.tsx";
import { Text } from "../../components/Text.tsx";
import { AnswerCard } from "./AnswerCard.tsx";
import { useKundliSession } from "./session.tsx";

export function GuidePending() {
  const { insightLoading, insightError } = useKundliSession();
  if (insightLoading || insightError) return null;
  return (
    <Card>
      <Text variant="body">Your reading is not available yet. Please try again in a moment.</Text>
    </Card>
  );
}

export function GuideDisclaimer({ text }: { text: string }) {
  return (
    <Text variant="small" className="mx-auto max-w-2xl text-center">
      {text}
    </Text>
  );
}

export function ReadingGrid({ readings }: { readings: GuideReading[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {readings.map((item) => (
        <Card key={item.id} className={item.id === "values" ? "md:col-span-2" : ""}>
          <Heading as="h3" size="sub">
            {item.title}
          </Heading>
          {item.label ? (
            <Text variant="caption" className="mt-1">
              {item.label}
            </Text>
          ) : null}
          <Text variant="lead" className="mt-3">
            {item.body}
          </Text>
        </Card>
      ))}
    </div>
  );
}

export function GuideCategoryPanel({ category, timeZone }: { category: GuideCategoryId; timeZone: string }) {
  const { form, insight, polished } = useKundliSession();
  const guide = (polished ?? insight)?.guide;
  const section = guide?.categories.find((item) => item.id === category);
  if (!guide || !section) return <GuidePending />;

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4">
      <div className="mb-2 text-center">
        <Heading as="h2" size="feature">
          {section.title}
        </Heading>
        <Text variant="lead" className="mt-2">
          {section.overview}
        </Text>
      </div>
      {section.answers.map((answer, index) => (
        <AnswerCard key={answer.id} answer={answer} name={form.full_name} timeZone={timeZone} defaultOpen={index === 0} />
      ))}
      <GuideDisclaimer text={guide.disclaimer} />
    </div>
  );
}
