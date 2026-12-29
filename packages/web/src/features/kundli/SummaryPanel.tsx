import { useState, type FormEvent } from "react";
import type { GuideCategoryId } from "@vedic-astro/shared";
import {
  LuBriefcase,
  LuCompass,
  LuGraduationCap,
  LuHeart,
  LuHeartPulse,
  LuHouse,
  LuMessageCircleQuestion,
  LuWandSparkles,
} from "react-icons/lu";
import { ApiError, fetchAiAnswer, fetchAiPolish } from "../../api/client.ts";
import type { ChartAnswer, PolishLength, PolishStyle } from "../../api/aiRequests.ts";
import { Badge } from "../../components/Badge.tsx";
import { Button } from "../../components/Button.tsx";
import { Card } from "../../components/Card.tsx";
import { Heading } from "../../components/Heading.tsx";
import { Input } from "../../components/Input.tsx";
import { SelectField } from "../../components/SelectField.tsx";
import { Text } from "../../components/Text.tsx";
import { personalise } from "../../lib/guideFormat.ts";
import { buildInsightRequest } from "../../request.ts";
import { GuideDisclaimer, GuidePending, ReadingGrid } from "./GuideCategoryPanel.tsx";
import type { KundliTabId } from "./navigation.ts";
import { useKundliSession } from "./session.tsx";

export const CATEGORY_ICON: Record<GuideCategoryId, typeof LuBriefcase> = {
  family: LuHeart,
  challenges: LuCompass,
  career: LuBriefcase,
  home: LuHouse,
  health: LuHeartPulse,
  education: LuGraduationCap,
};

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export function SummaryPanel({ onNavigate }: { onNavigate: (tab: KundliTabId) => void }) {
  const { form, evaluation, insight: kundli, polished, setPolished } = useKundliSession();
  const [polishBusy, setPolishBusy] = useState(false);
  const [polishError, setPolishError] = useState<string | null>(null);
  const [style, setStyle] = useState<PolishStyle>("standard");
  const [length, setLength] = useState<PolishLength>("standard");
  const [language, setLanguage] = useState("en");
  const [focus, setFocus] = useState("");

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<ChartAnswer | null>(null);
  const [askBusy, setAskBusy] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);

  const guide = (polished ?? kundli)?.guide;
  if (!kundli || !guide) return <GuidePending />;

  async function onPolish(event: FormEvent) {
    event.preventDefault();
    setPolishBusy(true);
    setPolishError(null);
    try {
      const doc = await fetchAiPolish(kundli!, {
        style,
        length,
        language,
        ...(focus.trim() ? { focus: focus.trim() } : {}),
      });
      setPolished(doc);
    } catch (error) {
      setPolishError(`${errorText(error, "The AI rewrite could not be prepared.")} Showing the standard reading.`);
      setPolished(null);
    } finally {
      setPolishBusy(false);
    }
  }

  async function onAsk(event: FormEvent) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) return;
    setAskBusy(true);
    setAskError(null);
    setAnswer(null);
    try {
      const year = evaluation ? Number(evaluation.date.slice(0, 4)) : undefined;
      const request = buildInsightRequest(form, {
        ...(evaluation ? { evaluation } : {}),
        bundle: true,
        ...(year !== undefined && Number.isInteger(year) ? { year } : {}),
      });
      setAnswer(await fetchAiAnswer(request, trimmed));
    } catch (error) {
      setAskError(errorText(error, "The answer could not be prepared. The standard readings above still apply."));
    } finally {
      setAskBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <div className="mx-auto max-w-2xl text-center">
        {polished ? <Badge tone="accent">AI-written reading</Badge> : null}
        <Heading as="h2" size="feature" className="mt-2">
          {guide.headline}
        </Heading>
        <Text variant="lead" className="mt-3">
          {personalise(guide.intro, form.full_name)}
        </Text>
        {polished ? (
          <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={() => setPolished(null)}>
            Back to standard reading
          </Button>
        ) : null}
      </div>

      <ReadingGrid readings={guide.readings} />

      <Heading as="h2" size="feature" className="mt-4 text-center">
        Answers to your life questions
      </Heading>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {guide.categories.map((category) => {
          const Icon = CATEGORY_ICON[category.id];
          const first = category.answers[0];
          return (
            <Card key={category.id} title={category.title} icon={<Icon />}>
              {first ? (
                <div className="grid gap-1">
                  <Text variant="emphasis">{first.question}</Text>
                  <Text variant="body">{first.verdict}</Text>
                </div>
              ) : null}
              <div className="mt-auto pt-4">
                <Button type="button" variant="secondary" size="sm" onClick={() => onNavigate(category.id)}>
                  {category.answers.length > 1 ? `See all ${category.answers.length} answers` : "Read the answer"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Card title="Have another question?" icon={<LuMessageCircleQuestion />}>
        <form onSubmit={onAsk} className="grid gap-3">
          <Input
            aria-label="Your question"
            placeholder="Ask in plain words, e.g. When is a good phase for work?"
            value={question}
            maxLength={500}
            onChange={(event) => setQuestion(event.target.value)}
          />
          <div>
            <Button type="submit" disabled={askBusy || !question.trim()}>
              <LuMessageCircleQuestion />
              {askBusy ? "Asking..." : "Ask"}
            </Button>
          </div>
        </form>
        {askError ? (
          <Text variant="body" className="mt-3">
            {askError}
          </Text>
        ) : null}
        {answer ? (
          <div className="mt-4 grid gap-3">
            <Text variant="body">{answer.answer}</Text>
            {answer.grounded && answer.citations.length > 0 ? (
              <Text variant="small">Based on: {answer.citations.join(", ")}</Text>
            ) : (
              <Text variant="small">Not indicated in the calculated readings provided.</Text>
            )}
            <Text variant="small">AI answer based on your reading.</Text>
          </div>
        ) : null}
      </Card>

      <Card title="Make it yours with AI" icon={<LuWandSparkles />}>
        <Text variant="body" className="mb-4">
          AI can reword your reading in a simpler or warmer style, change its length, or translate it. The meaning stays the same.
        </Text>
        <form onSubmit={onPolish} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <SelectField
              label="Style"
              name="ai-style"
              value={style}
              options={[
                { value: "standard", label: "Standard" },
                { value: "simple", label: "Very simple" },
                { value: "warm", label: "Warm" },
              ]}
              onChange={(event) => setStyle(event.target.value as PolishStyle)}
            />
            <SelectField
              label="Length"
              name="ai-length"
              value={length}
              options={[
                { value: "short", label: "Short" },
                { value: "standard", label: "Standard" },
                { value: "detailed", label: "Detailed" },
              ]}
              onChange={(event) => setLength(event.target.value as PolishLength)}
            />
            <SelectField
              label="Language"
              name="ai-language"
              value={language}
              options={[
                { value: "en", label: "English" },
                { value: "hi", label: "Hindi" },
                { value: "Hinglish (Hindi in English script)", label: "Hinglish" },
              ]}
              onChange={(event) => setLanguage(event.target.value)}
            />
          </div>
          <Input
            aria-label="Focus (optional)"
            placeholder="Focus (optional): e.g. career change, marriage timing"
            value={focus}
            maxLength={200}
            onChange={(event) => setFocus(event.target.value)}
          />
          {polishError ? <Text variant="body">{polishError}</Text> : null}
          <div>
            <Button type="submit" disabled={polishBusy}>
              <LuWandSparkles />
              {polishBusy ? "Rewriting..." : "Rewrite with AI"}
            </Button>
          </div>
        </form>
      </Card>

      <GuideDisclaimer text={guide.disclaimer} />
    </div>
  );
}
