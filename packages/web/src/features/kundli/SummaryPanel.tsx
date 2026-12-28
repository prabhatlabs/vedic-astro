import { useState, type FormEvent } from "react";
import type { InsightDocument, ProductId } from "@vedic-astro/shared";
import {
  LuBriefcase,
  LuCircleAlert,
  LuHeart,
  LuHourglass,
  LuMessageCircleQuestion,
  LuOrbit,
  LuScrollText,
  LuSparkles,
  LuStore,
  LuWandSparkles,
} from "react-icons/lu";
import { ApiError, fetchAiAnswer, fetchAiPolish } from "../../api/client.ts";
import type { ChartAnswer, PolishLength, PolishStyle } from "../../api/aiRequests.ts";
import { Badge } from "../../components/Badge.tsx";
import { BulletList } from "../../components/BulletList.tsx";
import { Button } from "../../components/Button.tsx";
import { Card } from "../../components/Card.tsx";
import { Eyebrow } from "../../components/Eyebrow.tsx";
import { Heading } from "../../components/Heading.tsx";
import { Input } from "../../components/Input.tsx";
import { SelectField } from "../../components/SelectField.tsx";
import { Text } from "../../components/Text.tsx";
import { formatInsightText } from "../../lib/insightFormat.ts";
import { buildInsightRequest } from "../../request.ts";
import { SUMMARY_CARD_TABS, moreDetailsTarget, moreDetailsTargetForLifeTab, type KundliTabId, type LifeTabId } from "./navigation.ts";
import { useKundliSession } from "./session.tsx";

type SummaryPanelProps = {
  timeZone: string;
  onNavigate: (tab: KundliTabId) => void;
};

const CARD_PRODUCT: Record<LifeTabId, ProductId> = {
  career: "career",
  marriage: "love",
  business: "business",
  future: "dasha_phal",
  horoscope: "horoscope",
};

const CARD_ICON: Record<LifeTabId, typeof LuBriefcase> = {
  career: LuBriefcase,
  marriage: LuHeart,
  business: LuStore,
  future: LuHourglass,
  horoscope: LuOrbit,
};

function errorText(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export function SummaryPanel({ timeZone, onNavigate }: SummaryPanelProps) {
  const { form, evaluation, getInsight, insightLoading } = useKundliSession();
  const kundli = getInsight("kundli");

  const [polished, setPolished] = useState<InsightDocument | null>(null);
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

  if (!kundli) {
    return (
      <Card title="Summary in simple words" icon={<LuSparkles />}>
        <Text variant="body">
          {insightLoading
            ? "Preparing your plain-language summary..."
            : "Your summary is being prepared. Please wait a moment or try the readings again."}
        </Text>
      </Card>
    );
  }

  const display = polished ?? kundli;
  const isAi = display.meta.generation_mode === "llm";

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
      setPolishError(`${errorText(error, "The AI rewrite could not be prepared.")} Showing the standard summary.`);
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
    <div className="grid gap-5">
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <Eyebrow variant="label" withOm>
            Summary in simple words
          </Eyebrow>
          {isAi ? <Badge tone="accent">AI-written summary</Badge> : null}
        </div>
        <Heading as="h2" size="feature" className="mt-2">
          {formatInsightText(display.tldr.headline, timeZone)}
        </Heading>
        <Text className="mt-3 text-secondary-fg">{formatInsightText(display.summary, timeZone)}</Text>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {display.tldr.points.map((item) => (
            <article
              key={item.topic}
              className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-4 py-3"
            >
              <Heading as="h3" size="sub" className="text-xl">
                {formatInsightText(item.topic, timeZone)}
              </Heading>
              <Text variant="body" className="mt-2">
                {formatInsightText(item.body, timeZone)}
              </Text>
            </article>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button type="button" onClick={() => onNavigate(moreDetailsTarget())}>
            <LuScrollText />
            More details
          </Button>
          {polished ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setPolished(null);
                setPolishError(null);
              }}
            >
              Back to standard summary
            </Button>
          ) : null}
        </div>
      </Card>

      <Card title="Make it yours with AI" icon={<LuWandSparkles />}>
        <Text variant="body" className="mb-4">
          The standard summary above is calculated from your chart. AI can only reword it — simpler, warmer, shorter, in another
          language, or focused on one topic — and every number stays checked against the original.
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

      <div className="grid gap-5 lg:grid-cols-2">
        {SUMMARY_CARD_TABS.map(({ tab, label }) => {
          const Icon = CARD_ICON[tab];
          const doc = getInsight(CARD_PRODUCT[tab], tab === "horoscope" ? "daily" : undefined);
          return (
            <Card key={tab} title={label} icon={<Icon />}>
              {doc ? (
                <div className="grid gap-3">
                  <Text variant="body" className="font-medium text-primary-text">
                    {formatInsightText(doc.tldr.headline, timeZone)}
                  </Text>
                  {doc.tldr.points.slice(0, 2).map((item) => (
                    <Text key={item.topic} variant="body">
                      <span className="font-medium text-primary-text">{formatInsightText(item.topic, timeZone)}: </span>
                      {formatInsightText(item.body, timeZone)}
                    </Text>
                  ))}
                </div>
              ) : (
                <Text variant="body">{insightLoading ? "Preparing this summary..." : "This summary is being prepared."}</Text>
              )}
              <div className="mt-4">
                <Button type="button" variant="secondary" onClick={() => onNavigate(moreDetailsTargetForLifeTab(tab))}>
                  More details
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Simple guidance" icon={<LuSparkles />}>
          <BulletList items={display.guidance.map((item) => formatInsightText(item, timeZone))} />
        </Card>
        <Card title="Things to handle gently" icon={<LuCircleAlert />}>
          <BulletList items={display.cautions.map((item) => formatInsightText(item, timeZone))} />
        </Card>
      </div>

      <Card title="Ask about your chart" icon={<LuMessageCircleQuestion />}>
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
            <Text variant="small">AI answer grounded in your calculated readings.</Text>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
