import { useEffect, useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import type { HoroscopePeriod } from "@vedic-astro/shared";
import { LuCalendar, LuClock, LuMapPin, LuMessageCircle } from "react-icons/lu";
import { Button } from "../../components/Button.tsx";
import { CardLiftContext } from "../../components/Card.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
import { Eyebrow } from "../../components/Eyebrow.tsx";
import { formatDate, formatLocalDateTime, titleCase } from "../../lib/format.ts";
import { buildInsightRequest } from "../../request.ts";
import { AskPanel } from "./ai/AskPanel.tsx";
import { STYLE_LANGUAGES, suggestionsFor, type SourceTarget } from "./ai/readingAi.ts";
import { ReadingStyleBar, ReadingStyleMenu } from "./ai/ReadingStyle.tsx";
import { useReadingAi } from "./ai/useReadingAi.ts";
import { GuideCategoryPanel } from "./GuideCategoryPanel.tsx";
import { HoroscopePanel } from "./HoroscopePanel.tsx";
import { isGuideTabId, resolveKundliTab, resolveTechnicalView, type KundliTabId } from "./navigation.ts";
import { ReadingSkeleton } from "./ReadingSheet.tsx";
import { SectionNav, SectionPager } from "./SectionNav.tsx";
import { useKundliSession } from "./session.tsx";
import { SummaryPanel } from "./SummaryPanel.tsx";
import { TechnicalPanel } from "./TechnicalPanel.tsx";

export function KundliResultPage() {
  const { form, chart, evaluation, insight, getInsight, insightError, loadInsights } = useKundliSession();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [period, setPeriod] = useState<HoroscopePeriod>("daily");
  const tabParam = params.get("tab");
  const tab = resolveKundliTab(tabParam);
  const focusId = params.get("q");

  const ai = useReadingAi(() => {
    const year = evaluation ? Number(evaluation.date.slice(0, 4)) : undefined;
    return buildInsightRequest(form, {
      ...(evaluation ? { evaluation } : {}),
      bundle: true,
      ...(year !== undefined && Number.isInteger(year) ? { year } : {}),
    });
  });

  useEffect(() => {
    if (chart) void loadInsights();
  }, [chart, loadInsights]);

  if (!chart) {
    return <Navigate to="/" replace />;
  }

  const local = formatLocalDateTime(chart.birth_input.local_datetime);
  const original = insight?.guide;
  const counts = Object.fromEntries((original?.categories ?? []).map((category) => [category.id, category.answers.length]));
  const aiReady = ai.available && Boolean(original);

  const goTo = (next: KundliTabId) => {
    setParams({ tab: next });
    window.scrollTo({ top: 0 });
  };
  const goToSource = ({ tab: next, answerId }: SourceTarget) => {
    ai.chat.close();
    setParams({ tab: next, q: answerId });
  };

  const kundliStyle = ai.styleFor("kundli", insight);
  const style = tab === "horoscope" ? ai.styleFor(`horoscope:${period}`, getInsight("horoscope", period)) : kundliStyle;
  const guide = style.document?.guide;
  const styled = aiReady && tab !== "technical" && Boolean(guide);
  const loading = !insight && !insightError;

  return (
    <CardLiftContext.Provider value={false}>
      <div data-reading-page className="-mt-4 grid min-w-0 gap-5 pb-16 sm:-mt-6 lg:gap-8 lg:pb-4">
        <header className="relative z-25 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-secondary-border pb-4 sm:pb-5">
          <div className="min-w-0">
            <Eyebrow variant="label" withOm>
              Janam Kundli
            </Eyebrow>
            <h1 className="mt-1 break-words text-4xl leading-tight text-primary-text sm:text-5xl">{form.full_name}</h1>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-secondary-fg">
              <li className="flex items-center gap-1.5">
                <LuCalendar aria-hidden className="text-accent-text" />
                {formatDate(local.date)}
              </li>
              <li className="flex items-center gap-1.5">
                <LuClock aria-hidden className="text-accent-text" />
                {local.time}
              </li>
              <li className="flex min-w-0 items-center gap-1.5">
                <LuMapPin aria-hidden className="shrink-0 text-accent-text" />
                <span className="truncate">{form.place_of_birth}</span>
              </li>
            </ul>
          </div>
          {aiReady ? (
            <div className={`flex flex-wrap gap-2 ${styled ? "" : "max-lg:hidden"}`}>
              {styled ? <ReadingStyleMenu style={style} /> : null}
              <div className="hidden lg:block">
                <Button type="button" onClick={() => ai.chat.show()}>
                  <LuMessageCircle aria-hidden />
                  Ask a question
                </Button>
              </div>
            </div>
          ) : null}
        </header>

        <div className="grid min-w-0 gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
          <SectionNav value={tab} counts={counts} onChange={goTo} />

          <div className="grid min-w-0 content-start gap-6">
            {insightError ? (
              <div className="grid gap-3">
                <ErrorBanner title="The readings could not be prepared" message={insightError} />
                <div className="flex justify-center">
                  <Button type="button" variant="secondary" onClick={() => void loadInsights(true)}>
                    Try again
                  </Button>
                </div>
              </div>
            ) : null}

            {tab === "technical" ? (
              <TechnicalPanel
                form={form}
                chart={chart}
                view={resolveTechnicalView(params.get("view"), tabParam)}
                onViewChange={(view) => setParams({ tab: "technical", view })}
              />
            ) : loading ? (
              <ReadingSkeleton />
            ) : insightError && !insight ? null : (
              <>
                {styled ? <ReadingStyleBar style={style} /> : null}
                <div
                  aria-busy={Boolean(style.pending)}
                  lang={STYLE_LANGUAGES.find((item) => item.id === style.active.language)?.lang}
                  className={`grid min-w-0 gap-6 transition-opacity ${style.pending ? "opacity-40" : ""}`}
                >
                  {tab === "about" ? (
                    <SummaryPanel
                      guide={guide}
                      today={getInsight("horoscope", "daily")?.guide}
                      name={form.full_name}
                      onNavigate={(next) => {
                        if (next === "horoscope") setPeriod("daily");
                        goTo(next);
                      }}
                      {...(aiReady
                        ? {
                            prompts: suggestionsFor("about").slice(0, 3),
                            onAsk: (question: string) => {
                              ai.chat.setContext(null);
                              ai.chat.show();
                              ai.chat.ask(question, null);
                            },
                          }
                        : {})}
                    />
                  ) : null}
                  {isGuideTabId(tab) ? (
                    <GuideCategoryPanel
                      key={focusId ? `${tab}:${location.key}` : tab}
                      guide={guide}
                      category={tab}
                      name={form.full_name}
                      timeZone={chart.birth_input.timezone}
                      focusId={focusId}
                      {...(aiReady
                        ? {
                            onAsk: (answer) => {
                              const source = original?.categories.find((c) => c.id === tab)?.answers.find((a) => a.id === answer.id);
                              ai.chat.show({ value: source?.question ?? answer.question, label: answer.question });
                            },
                          }
                        : {})}
                    />
                  ) : null}
                  {tab === "horoscope" ? (
                    <HoroscopePanel
                      guide={guide}
                      period={period}
                      onPeriodChange={setPeriod}
                      {...(aiReady ? { onAsk: () => ai.chat.show({ value: `My ${period} horoscope`, label: `${titleCase(period)} horoscope` }) } : {})}
                    />
                  ) : null}
                </div>
              </>
            )}

            <div className="mt-4">
              <SectionPager value={tab} onChange={goTo} />
            </div>
          </div>
        </div>

        {aiReady ? (
          <>
            <button
              type="button"
              onClick={() => ai.chat.show()}
              className="fixed bottom-5 right-4 z-20 flex cursor-pointer items-center gap-2 rounded-full border border-accent bg-primary-bg px-5 py-3 text-sm font-medium text-primary-fg shadow-popover lg:hidden"
            >
              <LuMessageCircle aria-hidden className="text-accent-soft" />
              Ask
            </button>
            <AskPanel chat={ai.chat} tab={tab} period={period} guide={original} onSource={goToSource} />
          </>
        ) : null}
      </div>
    </CardLiftContext.Provider>
  );
}
