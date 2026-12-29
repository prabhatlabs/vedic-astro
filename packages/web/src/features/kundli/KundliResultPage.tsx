import { useEffect } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { LuCalendar, LuClock, LuMapPin, LuOrbit, LuPlus, LuScrollText, LuSparkles } from "react-icons/lu";
import { Button } from "../../components/Button.tsx";
import { Chip } from "../../components/Chip.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
import { Eyebrow } from "../../components/Eyebrow.tsx";
import { Heading } from "../../components/Heading.tsx";
import { Ornament } from "../../components/Ornament.tsx";
import { Spinner } from "../../components/Spinner.tsx";
import { Tabs } from "../../components/Tabs.tsx";
import { formatDate, formatLocalDateTime } from "../../lib/format.ts";
import { GuideCategoryPanel } from "./GuideCategoryPanel.tsx";
import { HoroscopePanel } from "./HoroscopePanel.tsx";
import { KUNDLI_TAB_IDS, TAB_LABELS, isGuideTabId, resolveKundliTab, resolveTechnicalView, type KundliTabId } from "./navigation.ts";
import { useKundliSession } from "./session.tsx";
import { CATEGORY_ICON, SummaryPanel } from "./SummaryPanel.tsx";
import { TechnicalPanel } from "./TechnicalPanel.tsx";

const ICONS = { about: LuSparkles, ...CATEGORY_ICON, horoscope: LuOrbit, technical: LuScrollText };

const TABS = KUNDLI_TAB_IDS.map((id) => {
  const Icon = ICONS[id];
  return { id, label: TAB_LABELS[id], icon: <Icon /> };
});

export function KundliResultPage() {
  const { form, chart, insightError, insightLoading, loadInsights, reset } = useKundliSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab");
  const tab = resolveKundliTab(tabParam);
  const goToTab = (next: KundliTabId) => {
    setParams({ tab: next });
  };
  const jumpToTab = (next: KundliTabId) => {
    goToTab(next);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (chart) void loadInsights();
  }, [chart, loadInsights]);

  if (!chart) {
    return <Navigate to="/" replace />;
  }

  const local = formatLocalDateTime(chart.birth_input.local_datetime);

  return (
    <div className="grid min-w-0 gap-6 pb-4">
      <div className="animate-fade-up flex flex-col items-center gap-5 text-center">
        <Ornament />
        <Eyebrow>Janam Kundli</Eyebrow>
        <Heading as="h1" size="page" className="max-w-full break-words">
          {form.full_name}&apos;s Kundli
        </Heading>
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-secondary-fg">
          <Chip icon={<LuCalendar className="text-accent-text" />}>{formatDate(local.date)}</Chip>
          <Chip icon={<LuClock className="text-accent-text" />}>{local.time}</Chip>
          <Chip icon={<LuMapPin className="shrink-0 text-accent-text" />} className="max-w-full">
            <span className="truncate">{form.place_of_birth}</span>
          </Chip>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              reset();
              navigate("/");
            }}
          >
            <LuPlus />
            New Kundli
          </Button>
          {tab !== "technical" ? (
            <Button type="button" variant="secondary" onClick={() => goToTab("technical")}>
              <LuScrollText />
              Technical details
            </Button>
          ) : null}
        </div>
      </div>

      <Tabs tabs={TABS} value={tab} onChange={goToTab} />

      {insightLoading ? <Spinner label="Preparing your reading..." /> : null}
      {insightError ? (
        <div className="grid gap-3">
          <ErrorBanner title="The readings could not be prepared" message={insightError} />
          <div className="flex justify-center">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                void loadInsights(true);
              }}
            >
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {tab === "about" ? <SummaryPanel onNavigate={jumpToTab} /> : null}
      {isGuideTabId(tab) ? <GuideCategoryPanel key={tab} category={tab} timeZone={chart.birth_input.timezone} /> : null}
      {tab === "horoscope" ? <HoroscopePanel /> : null}
      {tab === "technical" ? (
        <TechnicalPanel
          form={form}
          chart={chart}
          view={resolveTechnicalView(params.get("view"), tabParam)}
          onViewChange={(view) => setParams({ tab: "technical", view })}
        />
      ) : null}
    </div>
  );
}
