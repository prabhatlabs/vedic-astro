import { useEffect } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import {
  LuBriefcase,
  LuCalendar,
  LuClock,
  LuHeart,
  LuHourglass,
  LuMapPin,
  LuOrbit,
  LuPlus,
  LuScrollText,
  LuSparkles,
  LuStore,
  LuSun,
} from "react-icons/lu";
import { Button } from "../../components/Button.tsx";
import { ErrorBanner } from "../../components/ErrorBanner.tsx";
import { Ornament } from "../../components/Ornament.tsx";
import { Spinner } from "../../components/Spinner.tsx";
import { Tabs } from "../../components/Tabs.tsx";
import { formatDate, formatLocalDateTime } from "../../lib/format.ts";
import { BasicPanel } from "./BasicPanel.tsx";
import { ChartsPanel } from "./ChartsPanel.tsx";
import { DashaPanel } from "./DashaPanel.tsx";
import { LifeSectionPanel, type LifeSectionId } from "./LifeSectionPanel.tsx";
import { ReportPanel } from "./ReportPanel.tsx";
import { useKundliSession } from "./session.tsx";

const TABS = [
  { id: "basic", label: "Basic", icon: <LuScrollText /> },
  { id: "charts", label: "Charts", icon: <LuSun /> },
  { id: "dasha", label: "Dasha", icon: <LuHourglass /> },
  { id: "career", label: "Career", icon: <LuBriefcase /> },
  { id: "marriage", label: "Marriage", icon: <LuHeart /> },
  { id: "business", label: "Business", icon: <LuStore /> },
  { id: "future", label: "Future", icon: <LuSparkles /> },
  { id: "horoscope", label: "Horoscope", icon: <LuOrbit /> },
  { id: "report", label: "Free Report", icon: <LuScrollText /> },
] as const;

type TabId = (typeof TABS)[number]["id"];

const LIFE_SECTIONS = new Set<TabId>(["career", "marriage", "business", "future", "horoscope"]);

function isTabId(value: string | null): value is TabId {
  return TABS.some((tab) => tab.id === value);
}

function isLifeSection(tab: TabId): tab is LifeSectionId {
  return LIFE_SECTIONS.has(tab);
}

export function KundliResultPage() {
  const { form, chart, insight, insightError, insightLoading, loadInsights, reset } = useKundliSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tabParam = params.get("tab");
  const tab: TabId = isTabId(tabParam) ? tabParam : "basic";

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
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-text">Janam Kundli</p>
        <h1 className="max-w-full break-words font-display text-4xl text-primary-text sm:text-5xl lg:text-6xl">
          {form.full_name}&apos;s Kundli
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-secondary-fg">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary-border bg-surface-bg px-3 py-1">
            <LuCalendar className="text-accent-text" />
            {formatDate(local.date)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary-border bg-surface-bg px-3 py-1">
            <LuClock className="text-accent-text" />
            {local.time}
          </span>
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-secondary-border bg-surface-bg px-3 py-1">
            <LuMapPin className="shrink-0 text-accent-text" />
            <span className="truncate">{form.place_of_birth}</span>
          </span>
        </div>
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
      </div>

      <Tabs
        tabs={[...TABS]}
        value={tab}
        onChange={(next) => {
          setParams({ tab: next });
        }}
      />

      {insightLoading ? <Spinner label="Preparing readings for every section..." /> : null}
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

      {tab === "basic" ? <BasicPanel form={form} chart={chart} /> : null}
      {tab === "charts" ? <ChartsPanel chart={chart} /> : null}
      {tab === "dasha" ? <DashaPanel chart={chart} /> : null}
      {isLifeSection(tab) ? <LifeSectionPanel chart={chart} section={tab} /> : null}
      {tab === "report" ? (
        <ReportPanel chart={chart} insight={insight} insightLoading={insightLoading} />
      ) : null}
    </div>
  );
}
